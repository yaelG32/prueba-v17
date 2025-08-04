document.addEventListener("DOMContentLoaded", () => {
    const aulas = document.querySelectorAll(".aula");

    aulas.forEach((aula) => {
        aula.addEventListener("click", () => {
            // Alternar clases
            if (aula.classList.contains("limpio")) {
                aula.classList.remove("limpio");
                aula.classList.add("sucio");
                aula.querySelector("span").textContent = "Sucio";
            } else {
                aula.classList.remove("sucio");
                aula.classList.add("limpio");
                aula.querySelector("span").textContent = "Limpio";
            }

            // Opcional: podrías redirigir a otra vista o guardar en la BD
            // const nombre = aula.getAttribute("data-nombre");
            // window.location.href = `/salon/${encodeURIComponent(nombre)}`;
        });
    });
});
