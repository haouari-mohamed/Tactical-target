
        // Game state variables
        let selectedTargets = new Set();
        let engagementMode = null; // 'recon', 'horizontal', 'vertical'
        let activeRow = null;
        let activeColumn = null;
        let hoveredCell = null;

        // Mission data
        const missionData = [
            ['Alpha', 'B-7', 'C-9', 'D-4', 'E-2', 'F-8'],
            ['Bravo', 'A-3', 'H-6', 'G-1', 'K-5', 'M-7'],
            ['Charlie', 'X-9', 'Y-2', 'Z-8', 'Q-4', 'R-6'],
            ['Delta', 'L-5', 'N-3', 'O-7', 'P-1', 'S-9'],
            ['Echo', 'T-8', 'U-4', 'V-6', 'W-2', 'J-5'],
            ['Foxtrot', 'I-7', 'F-3', 'G-9', 'H-1', 'K-8']
        ];

        const headers = ['UNIT', 'SECTOR-1', 'SECTOR-2', 'SECTOR-3', 'SECTOR-4', 'SECTOR-5'];

        // Initialize the grid
        function initializeGrid() {
            const headerRow = document.getElementById('headerRow');
            const gridBody = document.getElementById('gridBody');

            // Create headers
            headers.forEach((header, index) => {
                const th = document.createElement('th');
                th.innerHTML = `<span class="sector-label">${header}</span>`;
                th.dataset.colIndex = index;
                headerRow.appendChild(th);
            });

            // Create grid rows
            missionData.forEach((row, rowIndex) => {
                const tr = document.createElement('tr');
                tr.dataset.rowIndex = rowIndex;
                
                row.forEach((cell, colIndex) => {
                    const td = document.createElement('td');
                    td.className = 'target-cell';
                    td.dataset.rowIndex = rowIndex;
                    td.dataset.colIndex = colIndex;
                    
                    td.innerHTML = `
                        <div class="target-content">
                            <span class="target-data">${cell}</span>
                        </div>
                    `;
                    
                    // Add event listeners
                    td.addEventListener('click', () => acquireTarget(rowIndex, colIndex));
                    td.addEventListener('mouseenter', () => setHoveredCell(rowIndex, colIndex));
                    td.addEventListener('mouseleave', () => clearHoveredCell());
                    
                    tr.appendChild(td);
                });
                
                gridBody.appendChild(tr);
            });
        }

        // Crosshair cursor movement
        document.addEventListener('mousemove', (e) => {
            const crosshair = document.getElementById('crosshair');
            crosshair.style.left = (e.clientX - 15) + 'px';
            crosshair.style.top = (e.clientY - 15) + 'px';
        });

        // Target acquisition logic
        function acquireTarget(rowIndex, colIndex) {
            const targetKey = `${rowIndex}-${colIndex}`;
            
            // First target acquisition
            if (selectedTargets.size === 0) {
                selectedTargets.add(targetKey);
                engagementMode = 'recon';
                activeRow = rowIndex;
                activeColumn = colIndex;
            } else if (engagementMode === 'recon') {
                // Second target determines engagement vector
                const firstTarget = Array.from(selectedTargets)[0];
                const [firstRow, firstCol] = firstTarget.split('-').map(Number);
                
                if (rowIndex === firstRow) {
                    // Horizontal sweep
                    engagementMode = 'horizontal';
                    activeColumn = null;
                    selectedTargets.add(targetKey);
                } else if (colIndex === firstCol) {
                    // Vertical sweep
                    engagementMode = 'vertical';
                    activeRow = null;
                    selectedTargets.add(targetKey);
                } else {
                    // New target zone
                    selectedTargets.clear();
                    selectedTargets.add(targetKey);
                    activeRow = rowIndex;
                    activeColumn = colIndex;
                }
            } else if (engagementMode === 'horizontal') {
                // Horizontal engagement only
                if (rowIndex === activeRow) {
                    if (selectedTargets.has(targetKey)) {
                        selectedTargets.delete(targetKey);
                    } else {
                        selectedTargets.add(targetKey);
                    }
                }
            } else if (engagementMode === 'vertical') {
                // Vertical engagement only
                if (colIndex === activeColumn) {
                    if (selectedTargets.has(targetKey)) {
                        selectedTargets.delete(targetKey);
                    } else {
                        selectedTargets.add(targetKey);
                    }
                }
            }

            // Target acquisition animation
            const cell = document.querySelector(`[data-row-index="${rowIndex}"][data-col-index="${colIndex}"]`);
            cell.classList.add('target-acquired');
            setTimeout(() => {
                cell.classList.remove('target-acquired');
            }, 300);

            updateGrid();
        }

        // Hover effects
        function setHoveredCell(rowIndex, colIndex) {
            hoveredCell = `${rowIndex}-${colIndex}`;
            updateCrosshairHighlight();
        }

        function clearHoveredCell() {
            hoveredCell = null;
            updateCrosshairHighlight();
        }

        function updateCrosshairHighlight() {
            // Clear all crosshair classes
            document.querySelectorAll('.crosshair-row, .crosshair-column').forEach(el => {
                el.classList.remove('crosshair-row', 'crosshair-column');
            });

            if (hoveredCell) {
                const [hoveredRow, hoveredCol] = hoveredCell.split('-').map(Number);
                
                // Highlight row
                const row = document.querySelector(`tr[data-row-index="${hoveredRow}"]`);
                if (row) row.classList.add('crosshair-row');
                
                // Highlight column header
                const header = document.querySelector(`th[data-col-index="${hoveredCol}"]`);
                if (header) header.classList.add('crosshair-column');
            }
        }

        // Update grid visual state
        function updateGrid() {
            // Clear all state classes
            document.querySelectorAll('.tactical-grid th, .tactical-grid tr, .target-cell').forEach(el => {
                el.classList.remove(
                    'engagement-zone-vertical', 'engagement-zone-horizontal',
                    'recon-zone-vertical', 'recon-zone-horizontal',
                    'acquired', 'in-scope', 'out-of-range'
                );
            });

            // Update headers and rows based on engagement mode
            if (engagementMode === 'vertical' && activeColumn !== null) {
                const header = document.querySelector(`th[data-col-index="${activeColumn}"]`);
                if (header) header.classList.add('engagement-zone-vertical');
            } else if (engagementMode === 'recon' && activeColumn !== null) {
                const header = document.querySelector(`th[data-col-index="${activeColumn}"]`);
                if (header) header.classList.add('recon-zone-vertical');
            }

            if (engagementMode === 'horizontal' && activeRow !== null) {
                const row = document.querySelector(`tr[data-row-index="${activeRow}"]`);
                if (row) row.classList.add('engagement-zone-horizontal');
            } else if (engagementMode === 'recon' && activeRow !== null) {
                const row = document.querySelector(`tr[data-row-index="${activeRow}"]`);
                if (row) row.classList.add('recon-zone-horizontal');
            }

            // Update cells
            document.querySelectorAll('.target-cell').forEach(cell => {
                const rowIndex = parseInt(cell.dataset.rowIndex);
                const colIndex = parseInt(cell.dataset.colIndex);
                const targetKey = `${rowIndex}-${colIndex}`;
                
                // Check if acquired
                if (selectedTargets.has(targetKey)) {
                    cell.classList.add('acquired');
                    
                    // Add target lock indicator
                    let lockIndicator = cell.querySelector('.target-lock');
                    if (!lockIndicator) {
                        lockIndicator = document.createElement('div');
                        lockIndicator.className = 'target-lock';
                        lockIndicator.innerHTML = '<div class="lock-indicator">◎</div>';
                        cell.querySelector('.target-content').appendChild(lockIndicator);
                    }
                } else {
                    // Remove target lock indicator
                    const lockIndicator = cell.querySelector('.target-lock');
                    if (lockIndicator) {
                        lockIndicator.remove();
                    }
                }
                
                // Check if in scope
                const inScope = isTargetInScope(rowIndex, colIndex);
                if (inScope) {
                    cell.classList.add('in-scope');
                } else if (selectedTargets.size > 0) {
                    cell.classList.add('out-of-range');
                }
            });

            // Add laser effects
            updateLaserEffects();
            
            // Update UI
            updateUI();
        }

        function updateLaserEffects() {
            // Remove existing lasers
            document.querySelectorAll('.targeting-laser').forEach(laser => laser.remove());

            // Add horizontal laser for horizontal mode
            if (engagementMode === 'horizontal' && activeRow !== null) {
                document.querySelectorAll(`[data-row-index="${activeRow}"]`).forEach(cell => {
                    if (cell.tagName === 'TD') {
                        const laser = document.createElement('div');
                        laser.className = 'targeting-laser horizontal';
                        cell.querySelector('.target-content').appendChild(laser);
                    }
                });
            }

            // Add vertical laser for vertical mode
            if (engagementMode === 'vertical' && activeColumn !== null) {
                const header = document.querySelector(`th[data-col-index="${activeColumn}"]`);
                if (header) {
                    const laser = document.createElement('div');
                    laser.className = 'targeting-laser vertical';
                    header.appendChild(laser);
                }
            }
        }

        function isTargetInScope(rowIndex, colIndex) {
            if (selectedTargets.size === 0) return true;
            if (engagementMode === 'recon') return true;
            if (engagementMode === 'horizontal') return rowIndex === activeRow;
            if (engagementMode === 'vertical') return colIndex === activeColumn;
            return false;
        }

        function getMissionStatus() {
            if (selectedTargets.size === 0) return 'AWAITING ORDERS';
            if (engagementMode === 'recon') return 'RECON IN PROGRESS';
            if (engagementMode === 'horizontal') return `HORIZONTAL SWEEP - ROW ${activeRow + 1}`;
            if (engagementMode === 'vertical') return `VERTICAL SWEEP - ${headers[activeColumn]}`;
            return 'MISSION ACTIVE';
        }

        function updateUI() {
            document.getElementById('targetCount').textContent = selectedTargets.size;
            document.getElementById('engagementMode').textContent = engagementMode?.toUpperCase() || 'STANDBY';
            document.getElementById('missionStatus').textContent = getMissionStatus();
        }

        function abortMission() {
            selectedTargets.clear();
            engagementMode = null;
            activeRow = null;
            activeColumn = null;
            hoveredCell = null;
            updateGrid();
        }

        // Initialize the application
        initializeGrid();
        updateGrid();
   