(function () {
    const VERTEX_SHADER = `
        attribute vec2 aPosition;

        void main() {
            gl_Position = vec4(aPosition, 0.0, 1.0);
        }
    `;

    const FRAGMENT_SHADER = `
        #ifdef GL_ES
        precision mediump float;
        #endif

        uniform sampler2D tInput;
        uniform vec2 resolution;
        uniform float max_distort;
        uniform vec2 iMouse;

        vec2 barrelDistortion(vec2 coord, float amt) {
            vec2 cc = coord - iMouse;
            float dist = dot(cc, cc);
            return coord + cc * dist * amt;
        }

        float sat(float t) {
            return clamp(t, 0.0, 1.0);
        }

        float linterp(float t) {
            return sat(1.0 - abs(2.0 * t - 1.0));
        }

        float remap(float t, float a, float b) {
            return sat((t - a) / (b - a));
        }

        vec4 spectrum_offset(float t) {
            vec4 ret;
            float lo = step(t, 0.5);
            float hi = 1.0 - lo;
            float w = linterp(remap(t, 1.0 / 6.0, 5.0 / 6.0));
            ret = vec4(lo, 1.0, hi, 1.0) * vec4(1.0 - w, w, 1.0 - w, 1.0);
            return pow(ret, vec4(1.0 / 2.2));
        }

        const int num_iter = 37;

        void main() {
            vec2 uv = gl_FragCoord.xy / resolution.xy;
            uv.y = 1.0 - uv.y;
            float reci_num_iter_f = 1.0 / float(num_iter);
            vec4 sumcol = vec4(0.0);
            vec4 sumw = vec4(0.0);

            for (int i = 0; i < num_iter; ++i) {
                float t = float(i) * reci_num_iter_f;
                vec4 w = spectrum_offset(t);
                sumw += w;
                sumcol += w * texture2D(tInput, barrelDistortion(uv, 0.16 * max_distort * t));
            }

            gl_FragColor = sumcol / sumw;
        }
    `;

    function compileShader(gl, type, source) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            const message = gl.getShaderInfoLog(shader);
            gl.deleteShader(shader);
            throw new Error(`Chromatic aberration shader compilation failed: ${message}`);
        }
        return shader;
    }

    function findSourceCanvas(outputCanvas) {
        if (typeof H !== 'undefined' && H.canvas instanceof HTMLCanvasElement) {
            return H.canvas;
        }

        return [...document.querySelectorAll('body > canvas')]
            .filter((canvas) => canvas !== outputCanvas && canvas.width > 1 && canvas.height > 1)
            .sort((a, b) => (b.width * b.height) - (a.width * a.height))[0] || null;
    }

    window.createChromaticAberration = function createChromaticAberration(options) {
        const canvas = document.createElement('canvas');
        canvas.className = 'chromatic-aberration-canvas';
        canvas.setAttribute('aria-hidden', 'true');
        canvas.style.pointerEvents = 'none';
        canvas.style.visibility = 'hidden';
        document.body.appendChild(canvas);

        const gl = canvas.getContext('webgl', {
            alpha: false,
            antialias: true,
            powerPreference: 'high-performance'
        });

        if (!gl) {
            canvas.remove();
            console.warn('Chromatic aberration shader skipped: WebGL is unavailable.');
            return null;
        }

        let program;
        try {
            const vertexShader = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
            const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
            program = gl.createProgram();
            gl.attachShader(program, vertexShader);
            gl.attachShader(program, fragmentShader);
            gl.linkProgram(program);
            gl.deleteShader(vertexShader);
            gl.deleteShader(fragmentShader);

            if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
                throw new Error(`Chromatic aberration shader linking failed: ${gl.getProgramInfoLog(program)}`);
            }
        } catch (error) {
            console.error(error);
            canvas.remove();
            return null;
        }

        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
        );

        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        gl.useProgram(program);
        const positionLocation = gl.getAttribLocation(program, 'aPosition');
        gl.enableVertexAttribArray(positionLocation);
        gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

        const layer = {
            canvas,
            source: null,
            ready: false,
            resolutionLocation: gl.getUniformLocation(program, 'resolution'),
            distortionLocation: gl.getUniformLocation(program, 'max_distort'),
            mouseLocation: gl.getUniformLocation(program, 'iMouse'),
            textureLocation: gl.getUniformLocation(program, 'tInput')
        };

        gl.uniform1i(layer.textureLocation, 0);

        function render(state) {
            const source = layer.source || findSourceCanvas(canvas);
            if (!source) return;
            layer.source = source;

            const displayDensity = Math.min(
                window.devicePixelRatio || 1,
                options.maxPixelDensity
            );
            const targetWidth = Math.max(1, Math.round(state.width * displayDensity));
            const targetHeight = Math.max(1, Math.round(state.height * displayDensity));
            if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
                canvas.width = targetWidth;
                canvas.height = targetHeight;
                gl.viewport(0, 0, targetWidth, targetHeight);
            }

            gl.activeTexture(gl.TEXTURE0);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);

            gl.useProgram(program);
            gl.uniform2f(layer.resolutionLocation, targetWidth, targetHeight);
            gl.uniform1f(layer.distortionLocation, state.distortion);
            gl.uniform2f(layer.mouseLocation, state.mouseX, state.mouseY);
            gl.drawArrays(gl.TRIANGLES, 0, 6);

            if (!layer.ready) {
                layer.ready = true;
                canvas.style.visibility = 'visible';
            }
        }

        function handleShortcut(event) {
            if (
                event.key !== '1' ||
                event.repeat ||
                event.ctrlKey ||
                event.metaKey ||
                event.altKey ||
                event.target instanceof HTMLInputElement ||
                event.target instanceof HTMLTextAreaElement ||
                event.target instanceof HTMLSelectElement
            ) {
                return;
            }

            options.onShortcut();
            event.preventDefault();
        }

        document.addEventListener('keydown', handleShortcut);

        return {
            canvas,
            render,
            destroy() {
                document.removeEventListener('keydown', handleShortcut);
                gl.deleteTexture(texture);
                gl.deleteBuffer(buffer);
                gl.deleteProgram(program);
                canvas.remove();
            }
        };
    };
})();
