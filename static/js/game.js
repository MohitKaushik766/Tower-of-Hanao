// --- STATE MANAGEMENT ---
let numDisks = 3;
let towers = [[], [], []];
let moves = 0;
let minMoves = 0;
let history = [];
let selectedTower = null;
let isAnimating = false;
let autoSolving = false;
let startTime = null;
let timerInterval = null;

// Premium Neon Palette
const diskColors = [
    'linear-gradient(90deg, #ff0055, #ff5588)', // Ruby
    'linear-gradient(90deg, #00d2ff, #3a7bd5)', // Ocean
    'linear-gradient(90deg, #00ff87, #60efff)', // Mint
    'linear-gradient(90deg, #f6d365, #fda085)', // Sunset
    'linear-gradient(90deg, #b06ab3, #4568dc)', // Violet
    'linear-gradient(90deg, #f83600, #f9d423)', // Fire
    'linear-gradient(90deg, #4facfe, #00f2fe)', // Ice
    'linear-gradient(90deg, #ff0844, #ffb199)', // Peach
    'linear-gradient(90deg, #96fbc4, #f9f586)', // Lemon
    'linear-gradient(90deg, #c471f5, #fa71cd)'  // Pink
];

// --- INITIALIZATION ---
function initGame() {
    numDisks = parseInt(document.getElementById('difficulty').value);
    minMoves = Math.pow(2, numDisks) - 1;
    document.getElementById('min-moves').innerText = minMoves;
    
    towers = [[], [], []];
    moves = 0;
    history = [];
    selectedTower = null;
    isAnimating = false;
    autoSolving = false;
    
    clearInterval(timerInterval);
    startTime = null;
    document.getElementById('timer').innerText = "00:00";
    updateStats();
    
    document.getElementById('victory-message').classList.add('hidden');
    
    const container = document.getElementById('disk-container');
    container.innerHTML = '';
    
    // Create Disks
    for (let i = numDisks - 1; i >= 0; i--) {
        const disk = document.createElement('div');
        disk.className = 'disk';
        disk.id = `disk-${i}`;
        
        // Calculate dynamic width based on parent constraints
        const maxWidth = 20; // percentage of tower width
        const minWidth = 5;
        const width = minWidth + (i * ((maxWidth - minWidth) / Math.max(1, numDisks - 1)));
        
        disk.style.width = `${width}%`;
        disk.style.background = diskColors[i % diskColors.length];
        
        container.appendChild(disk);
        towers[0].push(i);
    }
    
    renderDisks();
}

function startTimer() {
    if (startTime) return;
    startTime = Date.now();
    timerInterval = setInterval(() => {
        const elapsed = Math.floor((Date.now() - startTime) / 1000);
        const m = String(Math.floor(elapsed / 60)).padStart(2, '0');
        const s = String(elapsed % 60).padStart(2, '0');
        document.getElementById('timer').innerText = `${m}:${s}`;
    }, 1000);
}

function updateStats() {
    document.getElementById('move-count').innerText = moves;
    let eff = moves === 0 ? 100 : Math.max(0, Math.round((minMoves / moves) * 100));
    document.getElementById('efficiency').innerText = `${eff}%`;
}

// --- RENDERING ENGINE ---
function renderDisks() {
    const towerElements = document.querySelectorAll('.tower-area');
    const baseHeight = 20; // Matches CSS
    const diskHeight = 28; // Matches CSS
    
    for (let t = 0; t < 3; t++) {
        const towerX = towerElements[t].offsetLeft;
        const towerW = towerElements[t].offsetWidth;
        
        for (let d = 0; d < towers[t].length; d++) {
            const diskId = towers[t][d];
            const diskEl = document.getElementById(`disk-${diskId}`);
            
            // Calculate center position
            const diskW = diskEl.offsetWidth;
            const targetLeft = towerX + (towerW / 2) - (diskW / 2);
            const targetBottom = baseHeight + (d * diskHeight);
            
            diskEl.style.left = `${targetLeft}px`;
            diskEl.style.bottom = `${targetBottom}px`;
            
            // Handle selection visual
            if (selectedTower === t && d === towers[t].length - 1) {
                diskEl.classList.add('selected');
            } else {
                diskEl.classList.remove('selected');
            }
        }
    }
}

window.addEventListener('resize', renderDisks);

// --- INTERACTION LOGIC (Click-to-Move) ---
function handleTowerClick(towerIndex) {
    if (isAnimating || autoSolving) return;
    startTimer();
    
    // Pick up a disk
    if (selectedTower === null) {
        if (towers[towerIndex].length > 0) {
            selectedTower = towerIndex;
            renderDisks();
        }
    } 
    // Drop a disk
    else {
        if (selectedTower !== towerIndex) {
            const srcStack = towers[selectedTower];
            const destStack = towers[towerIndex];
            
            const diskToMove = srcStack[srcStack.length - 1];
            const topDiskDest = destStack.length > 0 ? destStack[destStack.length - 1] : Infinity;
            
            // Validate Rule
            if (diskToMove < topDiskDest) {
                // Valid Move
                history.push({ src: selectedTower, dest: towerIndex });
                destStack.push(srcStack.pop());
                moves++;
                updateStats();
                checkWin();
            } else {
                // Invalid Move Feedback (screen shake or red flash could go here)
                console.log("Invalid move!");
            }
        }
        selectedTower = null;
        renderDisks();
    }
}

function undoMove() {
    if (isAnimating || autoSolving || history.length === 0) return;
    const lastMove = history.pop();
    const disk = towers[lastMove.dest].pop();
    towers[lastMove.src].push(disk);
    moves--;
    updateStats();
    selectedTower = null;
    renderDisks();
}

function checkWin() {
    if (towers[2].length === numDisks) {
        clearInterval(timerInterval);
        document.getElementById('final-moves').innerText = moves;
        document.getElementById('final-time').innerText = document.getElementById('timer').innerText;
        document.getElementById('victory-message').classList.remove('hidden');
        saveScore();
    }
}

// --- API INTEGRATION ---
async function saveScore() {
    const scoreData = {
        disks: numDisks,
        moves: moves,
        time: Math.floor((Date.now() - startTime) / 1000),
        date: new Date().toISOString()
    };
    
    try {
        await fetch('/api/scores', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(scoreData)
        });
    } catch (e) {
        console.error("Could not save score to Flask backend:", e);
    }
}

// --- AUTO-SOLVER (Recursive Generator) ---
function* hanoiGenerator(n, src, aux, dest) {
    if (n > 0) {
        yield* hanoiGenerator(n - 1, src, dest, aux);
        yield { src, dest };
        yield* hanoiGenerator(n - 1, aux, src, dest);
    }
}

function startAutoSolve() {
    if (autoSolving) return;
    initGame(); // Reset board to clean state
    autoSolving = true;
    startTimer();
    
    const generator = hanoiGenerator(numDisks, 0, 1, 2);
    
    function nextMove() {
        if (!autoSolving) return;
        const result = generator.next();
        
        if (!result.done) {
            const move = result.value;
            towers[move.dest].push(towers[move.src].pop());
            moves++;
            updateStats();
            renderDisks();
            
            // Adjust speed based on difficulty
            const delay = numDisks > 7 ? 50 : 300;
            setTimeout(nextMove, delay);
        } else {
            autoSolving = false;
            checkWin();
        }
    }
    nextMove();
}

// Boot
window.onload = initGame;
// --- AI HINT BOT ---
function provideHint() {
    if (autoSolving || isAnimating) return;

    // 1. Calculate the perfect next move based on current state
    const nextMove = calculateOptimalNextMove(numDisks, 0, 1, 2);
    if (!nextMove) return; // Puzzle already solved

    // 2. Visually highlight the disk and the target peg
    const diskToMove = document.getElementById(`disk-${nextMove.disk}`);
    const targetTower = document.querySelectorAll('.tower-area')[nextMove.dest];

    // Flash the disk yellow
    const originalShadow = diskToMove.style.boxShadow;
    diskToMove.style.boxShadow = "0 0 30px 10px rgba(255, 255, 0, 0.8)";
    diskToMove.style.transform = "translateY(-20px)";
    
    // Flash the target tower
    targetTower.querySelector('.peg').style.filter = "brightness(2) drop-shadow(0 0 20px yellow)";

    // Remove the hint after 1.5 seconds
    setTimeout(() => {
        diskToMove.style.boxShadow = originalShadow;
        diskToMove.style.transform = "translateY(0)";
        targetTower.querySelector('.peg').style.filter = "";
    }, 1500);
}

function calculateOptimalNextMove(n, src, aux, dest) {
    // A brilliant algorithm that calculates the optimal move 
    // from ANY arbitrary board state without needing to simulate from the beginning.
    for (let i = n - 1; i >= 0; i--) {
        let currentPeg = -1;
        // Find which peg this disk is currently on
        for (let t = 0; t < 3; t++) {
            if (towers[t].includes(i)) currentPeg = t;
        }

        // If the largest out-of-place disk is not on its target, we must move it
        if (currentPeg !== dest) {
            // To move this disk, all smaller disks must go to the auxiliary peg
            const newAux = 3 - currentPeg - dest;
            return getFirstMoveToState(i, currentPeg, newAux, dest);
        }
    }
    return null; // All disks are on the target peg
}

function getFirstMoveToState(diskSize, curr, aux, dest) {
    if (diskSize === 0) return { disk: 0, src: curr, dest: dest };
    
    let currentPeg = -1;
    for (let t = 0; t < 3; t++) if (towers[t].includes(diskSize - 1)) currentPeg = t;

    // If the next smallest disk is in the way, we must move IT first
    if (currentPeg !== aux) {
        const newAux = 3 - currentPeg - aux;
        return getFirstMoveToState(diskSize - 1, currentPeg, dest, aux);
    }
    // If smaller disks are out of the way, move the target disk
    return { disk: diskSize, src: curr, dest: dest };
}