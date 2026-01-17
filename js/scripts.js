let numeroMinas;
let puntuacion;
let juegoActivo = false;
let casillasReveladas = 0;
let totalCasillas = 100;

// Asegurar que el protector esté oculto al cargar
function inicializar() {
    const protector = document.getElementById("protector");
    const mensajeFinal = document.getElementById("mensajeFinal");
    if (protector) {
        protector.classList.add('ocultar');
        protector.style.display = 'none';
    }
    if (mensajeFinal) {
        mensajeFinal.classList.add('ocultar');
        mensajeFinal.style.display = 'none';
    }
    iniciarJuego();
}

// Ejecutar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
} else {
    inicializar();
}

function iniciarJuego() {
    juegoActivo = false;
    casillasReveladas = 0;
    const boton = document.getElementById("empezar");
    boton.removeAttribute("hidden");
    const numerMinas = document.getElementById("numMinas");
    numerMinas.removeAttribute("hidden");
    
    boton.removeEventListener('click', empezar);
    boton.addEventListener('click', empezar);
}

function empezar() {
    const valor = document.getElementById("numMinas").value;
    const errorDiv = document.getElementById("error");

    if (!valor || valor.trim() === "") {
        errorDiv.innerHTML = "Por favor, introduce un número de minas";
        errorDiv.setAttribute("aria-live", "polite");
        return;
    }

    const numMinas = parseInt(valor);

    if (isNaN(numMinas) || numMinas < 5 || numMinas > 50) {
        errorDiv.innerHTML = "El número de minas debe estar entre 5 y 50";
        errorDiv.setAttribute("aria-live", "polite");
    } else {
        errorDiv.innerHTML = "";
        errorDiv.removeAttribute("aria-live");
        numeroMinas = numMinas;
        comenzarJuego();
    }
}

function comenzarJuego() {
    juegoActivo = true;
    casillasReveladas = 0;
    const boton = document.getElementById("empezar");
    boton.setAttribute("hidden", "true");
    const numerMinas = document.getElementById("numMinas");
    numerMinas.setAttribute("hidden", "true");


    const tablero = document.querySelector(".casillas");
    tablero.innerHTML = "";

    // Crear tablero 10x10
    for (let i = 0; i < 10; i++) {
        for (let j = 0; j < 10 ; j++) {
            const casilla = document.createElement("div");
            casilla.classList.add('casilla');
            casilla.classList.add('oculto');
            tablero.appendChild(casilla);
        }
    }
    asignarMinas();
    contactoMinas();
    puntuacion = 0;
    actualizarPuntos();

    const casillas = Array.from(document.querySelectorAll('.casilla'));
    const numMinas = numeroMinas;
    const casillasSinMinas = totalCasillas - numMinas;
    
    casillas.forEach(casilla => {
        casilla.addEventListener('click', () => {
            if (!juegoActivo || !casilla.classList.contains('oculto')) {
                return;
            }
            
            casilla.classList.remove('oculto');
            casillasReveladas++;
            let numeroCasilla = parseInt(casilla.textContent) || 0;
            puntuacion += (numeroCasilla + 1) * numMinas;
            actualizarPuntos();

            if (casilla.classList.contains('mina')) {
                finalizarJuego(false);
            } else if (casillasReveladas === casillasSinMinas) {
                finalizarJuego(true);
            }
        });
        
    });
}

function actualizarPuntos() {
    const puntosDiv = document.getElementById("puntos");
    puntosDiv.innerHTML = `${puntuacion} <br>puntos`;
}

function asignarMinas() {
    //El numero de minas vendrá determinado por la variable numeroMinas
    const casillas = Array.from(document.querySelectorAll('.casilla'));
    let minasColocadas = 0;

    // Asegurar que no se coloquen más minas de las disponibles
    const maxMinas = Math.min(numeroMinas, casillas.length);

    while (minasColocadas < maxMinas) {
        const posicion = Math.floor(Math.random() * casillas.length);
        const casilla = casillas[posicion];

        if (!casilla.classList.contains('mina')) {
            casilla.classList.add('mina');
            minasColocadas++;
        }
    }
    console.log("Minas colocadas: ", minasColocadas);
}

function contactoMinas() {
    const casillas = Array.from(document.querySelectorAll('.casilla'));
    const columnas = 10;
    const filas = Math.floor(casillas.length / columnas);

    for (let i = 0; i < casillas.length; i++) {

        if (casillas[i].classList.contains('mina')) {
            continue;
        }

        let numMinasAlrededor = 0;
        const fila = Math.floor(i / columnas);
        const columna = i % columnas;

        for (let direccionFilas = -1; direccionFilas <= 1; direccionFilas++) {
            for (let direccionColumnas = -1; direccionColumnas <= 1; direccionColumnas++) {

                //Posicion de la mina, la salto
                if (direccionFilas === 0 && direccionColumnas === 0) {
                    continue;
                }

                const nuevaFila = fila + direccionFilas;
                const nuevaColumna = columna + direccionColumnas;

                if (nuevaFila >= 0 && nuevaFila < filas && nuevaColumna >= 0 && nuevaColumna < columnas) {
                    const posicion = nuevaFila * columnas + nuevaColumna;
                    if (casillas[posicion] && casillas[posicion].classList.contains('mina')) {
                        numMinasAlrededor++;
                    }
                }
            }
        }

        if (numMinasAlrededor === 1) {
            casillas[i].classList.add('poco');
            casillas[i].textContent = numMinasAlrededor;
        }else if (numMinasAlrededor === 2) {
            casillas[i].classList.add('medio');
            casillas[i].textContent = numMinasAlrededor;
        }else if (numMinasAlrededor >= 3) {
            casillas[i].classList.add('mucho');
            casillas[i].textContent = numMinasAlrededor;
        }
    }
}

function finalizarJuego(resultado) {
    juegoActivo = false;
    const protector = document.getElementById("protector");
    const mensajeFinal = document.getElementById("mensajeFinal");
    const puntuacionFinal = puntuacion;

    // Mostrar todas las minas
    mostrarTodasLasMinas();

    // Asegurar que el protector se muestre correctamente
    if (protector) {
        protector.classList.remove('ocultar');
        protector.style.display = 'flex';
    }
    if (mensajeFinal) {
        mensajeFinal.classList.remove('ocultar');
        mensajeFinal.style.display = 'block';
    }

    // Limpiar contenido previo
    mensajeFinal.innerHTML = "";

    const mensaje = document.createElement("div");
    if (resultado) {
        mensaje.textContent = "¡Has ganado!";
        mensaje.style.color = "#4CAF50";
        mensaje.style.fontSize = "2em";
        mensaje.style.marginBottom = "10px";
    } else {
        mensaje.textContent = "¡Has perdido!";
        mensaje.style.color = "#f44336";
        mensaje.style.fontSize = "2em";
        mensaje.style.marginBottom = "10px";
    }
    mensajeFinal.appendChild(mensaje);

    const puntosTexto = document.createElement("div");
    puntosTexto.textContent = `Puntuación: ${puntuacionFinal} puntos`;
    puntosTexto.style.fontSize = "1.2em";
    puntosTexto.style.marginBottom = "20px";
    puntosTexto.style.opacity = "0.9";
    mensajeFinal.appendChild(puntosTexto);

    const volver = document.createElement("button");
    volver.textContent = "Volver a jugar";
    volver.classList.add('volver'); 
    volver.addEventListener('click', () => {
        if (protector) {
            protector.classList.add('ocultar');
            protector.style.display = 'none';
        }
        if (mensajeFinal) {
            mensajeFinal.classList.add('ocultar');
            mensajeFinal.style.display = 'none';
            mensajeFinal.innerHTML = "";
        }
        numeroMinas = 0;
        puntuacion = 0;

        const tablero = document.querySelector(".casillas");
        if (tablero) {
            tablero.innerHTML = "";
        }
        const inputMinas = document.getElementById("numMinas");
        if (inputMinas) {
            inputMinas.value = "";
        }

        actualizarPuntos();
        iniciarJuego();
    });
    mensajeFinal.appendChild(volver);
}

function mostrarTodasLasMinas() {
    const casillas = Array.from(document.querySelectorAll('.casilla'));
    casillas.forEach(casilla => {
        // Quitar la clase oculto de todas las casillas para que se vean todas
        casilla.classList.remove('oculto');
    });
}