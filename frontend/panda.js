document.addEventListener('mousemove', (e) => {
    const eyes = document.querySelectorAll('.eye');
    
    eyes.forEach(eye => {
        const pupil = eye.querySelector('.pupil');
        const rect = eye.getBoundingClientRect();
        const x = rect.left + rect.width / 2;
        const y = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientX - x, e.clientY - y);
        const distance = Math.min(
            Math.hypot(e.clientX - x, e.clientY - y),
            10
        );
        const pupilX = Math.sin(angle) * distance;
        const pupilY = Math.cos(angle) * distance;
        
        pupil.style.transform = `translate(-50%, -50%) translate(${pupilX}px, ${pupilY}px)`;
    });
});
