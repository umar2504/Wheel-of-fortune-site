document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const canvas = document.getElementById('wheel');
    const ctx = canvas.getContext('2d');
    const spinBtn = document.getElementById('spin-btn');
    const addBtn = document.getElementById('add-btn');
    const optionInput = document.getElementById('option-input');
    const optionsList = document.getElementById('options-list');
    const resultDisplay = document.getElementById('result');
    
    // Wheel properties
    let wheelOptions = ['Prize 1', 'Prize 2', 'Prize 3', 'Prize 4', 'Prize 5', 'Prize 6'];
    let rotationAngle = 0;
    let isSpinning = false;
    
    // Colors for wheel segments
    const colors = [
        '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40',
        '#8AC24A', '#00BCD4', '#E91E63', '#3F51B5', '#FFC107', '#009688'
    ];
    
    // Initialize the wheel
    initWheel();
    updateOptionsList();
    
    // Resize canvas when window resizes
    window.addEventListener('resize', resizeCanvas);
    
    // Event listeners
    spinBtn.addEventListener('click', spinWheel);
    addBtn.addEventListener('click', addOption);
    optionInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addOption();
        }
    });
    
    // Functions
    function resizeCanvas() {
        const container = canvas.parentElement;
        const containerWidth = container.clientWidth;
        
        // Set canvas size based on container width, but not larger than 500px
        const size = Math.min(containerWidth - 40, 500);
        
        canvas.width = size;
        canvas.height = size;
        
        // Redraw the wheel with the new size
        drawWheel();
    }
    
    function initWheel() {
        resizeCanvas();
        drawWheel();
    }
    
    function drawWheel() {
        // Clear the canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;
        
        // Draw wheel segments
        const segmentAngle = (2 * Math.PI) / wheelOptions.length;
        
        for (let i = 0; i < wheelOptions.length; i++) {
            // Calculate angles for this segment
            const startAngle = i * segmentAngle + rotationAngle;
            const endAngle = (i + 1) * segmentAngle + rotationAngle;
            
            // Draw segment
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            ctx.closePath();
            
            // Fill with color
            ctx.fillStyle = colors[i % colors.length];
            ctx.fill();
            
            // Add segment border
            ctx.lineWidth = 2;
            ctx.strokeStyle = 'white';
            ctx.stroke();
            
            // Add text
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(startAngle + segmentAngle / 2);
            
            // Text properties
            ctx.textAlign = 'right';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = 'white';
            ctx.font = `bold ${Math.max(12, radius / 12)}px Montserrat`;
            
            // Add text shadow for better readability
            ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
            ctx.shadowBlur = 2;
            ctx.shadowOffsetX = 1;
            ctx.shadowOffsetY = 1;
            
            // Truncate text if too long
            let text = wheelOptions[i];
            const maxTextLength = radius * 0.8;
            const textWidth = ctx.measureText(text).width;
            
            if (textWidth > maxTextLength) {
                // Truncate text to fit
                let truncatedText = text;
                while (ctx.measureText(truncatedText + '...').width > maxTextLength && truncatedText.length > 0) {
                    truncatedText = truncatedText.slice(0, -1);
                }
                text = truncatedText + '...';
            }
            
            // Draw the text at 75% of radius length
            ctx.fillText(text, radius * 0.75, 0);
            ctx.restore();
        }
        
        // Draw center circle
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius * 0.1, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#333';
        ctx.stroke();
    }
    
    function spinWheel() {
        if (isSpinning || wheelOptions.length < 2) {
            if (wheelOptions.length < 2) {
                alert('Please add at least 2 options to spin the wheel!');
            }
            return;
        }
        
        isSpinning = true;
        resultDisplay.textContent = 'Spinning...';
        
        // Remove any existing animation class and force reflow
        canvas.classList.remove('spinning');
        void canvas.offsetWidth;
        
        // Generate random rotation (between 5 and 10 full rotations)
        const spinDuration = 4000; // 4 seconds
        const minRotations = 5;
        const maxRotations = 10;
        const rotations = minRotations + Math.random() * (maxRotations - minRotations);
        const targetAngle = rotationAngle + (Math.PI * 2 * rotations);
        
        // Animate the spin
        const startTime = performance.now();
        const startAngle = rotationAngle;
        
        function animateSpin(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / spinDuration, 1);
            
            // Easing function for smooth deceleration
            const easeOut = function(t) {
                return 1 - Math.pow(1 - t, 3);
            };
            
            rotationAngle = startAngle + (targetAngle - startAngle) * easeOut(progress);
            drawWheel();
            
            if (progress < 1) {
                requestAnimationFrame(animateSpin);
            } else {
                finishSpin();
            }
        }
        
        requestAnimationFrame(animateSpin);
    }
    
    function finishSpin() {
        isSpinning = false;
        
        // Normalize the rotation angle
        rotationAngle = rotationAngle % (Math.PI * 2);
        if (rotationAngle < 0) rotationAngle += Math.PI * 2;
        
        // Determine the winning segment
        const segmentAngle = (Math.PI * 2) / wheelOptions.length;
        // The pointer is at the top (PI/2 from the right horizontal)
        const pointerAngle = Math.PI * 1.5;
        
        // Calculate which segment is at the pointer position
        // We need to adjust by the current rotation
        let winningSegment = Math.floor(((pointerAngle - rotationAngle) % (Math.PI * 2)) / segmentAngle);
        
        // Adjust for negative angles or overflow
        if (winningSegment < 0) winningSegment += wheelOptions.length;
        if (winningSegment >= wheelOptions.length) winningSegment = 0;
        
        // Display the result
        resultDisplay.textContent = wheelOptions[winningSegment];
        
        // Add a highlight effect to the winning segment
        highlightWinningSegment(winningSegment);
    }
    
    function highlightWinningSegment(segmentIndex) {
        // Redraw the wheel
        drawWheel();
        
        // Draw a highlight on the winning segment
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;
        const segmentAngle = (2 * Math.PI) / wheelOptions.length;
        
        const startAngle = segmentIndex * segmentAngle + rotationAngle;
        const endAngle = (segmentIndex + 1) * segmentAngle + rotationAngle;
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();
        
        // Add a glow effect
        ctx.lineWidth = 6;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.stroke();
    }
    
    function addOption() {
        const option = optionInput.value.trim();
        
        if (option && wheelOptions.length < 12) {
            wheelOptions.push(option);
            optionInput.value = '';
            updateOptionsList();
            drawWheel();
        } else if (wheelOptions.length >= 12) {
            alert('Maximum 12 options allowed!');
        } else {
            alert('Please enter a valid option!');
        }
        
        optionInput.focus();
    }
    
    function removeOption(index) {
        if (!isSpinning && wheelOptions.length > 1) {
            wheelOptions.splice(index, 1);
            updateOptionsList();
            drawWheel();
        } else if (isSpinning) {
            alert('Cannot remove options while wheel is spinning!');
        } else if (wheelOptions.length <= 1) {
            alert('Cannot remove the last option!');
        }
    }
    
    function updateOptionsList() {
        // Clear the list
        optionsList.innerHTML = '';
        
        // Add each option to the list
        wheelOptions.forEach((option, index) => {
            const li = document.createElement('li');
            li.className = 'option-item';
            
            const span = document.createElement('span');
            span.className = 'option-text';
            span.textContent = option;
            
            const removeBtn = document.createElement('button');
            removeBtn.className = 'remove-option';
            removeBtn.innerHTML = '&times;';
            removeBtn.addEventListener('click', () => removeOption(index));
            
            li.appendChild(span);
            li.appendChild(removeBtn);
            optionsList.appendChild(li);
        });
    }
});