let processes = [];
let simulationIndex = 0;
let interval;
let isPaused = false;
let currentTime = 0;
let ganttData = [];
let completedCount = 0;

const colors = ["#dc2626", "#ef4444", "#f87171", "#b91c1c", "#991b1b", "#7f1d1d"];

function updateStats() {
  document.getElementById('totalProcesses').textContent = processes.length;
  document.getElementById('currentTime').textContent = currentTime;
  document.getElementById('completedProcesses').textContent = completedCount;
  
  if (processes.length > 0) {
    const efficiency = Math.min(100, (completedCount / processes.length) * 100).toFixed(0);
    document.getElementById('efficiency').textContent = efficiency + '%';
  } else {
    document.getElementById('efficiency').textContent = '0%';
  }
}

function addProcess() {
  const name = document.getElementById("processName").value || `P${processes.length + 1}`;
  const burst = parseInt(document.getElementById("burstTime").value);
  const priority = parseInt(document.getElementById("priority").value) || 1;

  if (!burst || burst <= 0) {
    showNotification("Please enter a valid burst time", "error");
    return;
  }

  processes.push({ name, burst, priority, remaining: burst });
  renderProcessList();
  updateStats();
  showNotification(`Process ${name} added successfully`, "success");
  
  document.getElementById("processName").value = '';
  document.getElementById("burstTime").value = '';
  document.getElementById("priority").value = '';
}

function deleteProcess() {
  if (processes.length === 0) {
    showNotification("No processes to delete", "error");
    return;
  }
  const deleted = processes.pop();
  renderProcessList();
  updateStats();
  showNotification(`Process ${deleted.name} removed`, "success");
}

function renderProcessList() {
  const list = document.getElementById("processList");
  list.innerHTML = "";
  
  if (processes.length === 0) {
    list.innerHTML = '<li style="text-align: center; color: #737373;">No processes added yet</li>';
    return;
  }
  
  processes.forEach((p, i) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
        <strong>${p.name}</strong>
        <span style="color: #737373;">Burst: ${p.burst}ms | Priority: ${p.priority}</span>
      </div>
      <div class="progress-bar">
        <div id="progress-${i}" class="progress" style="background:${colors[i % colors.length]}"></div>
      </div>
    `;
    list.appendChild(li);
  });
}

function startSimulation() {
  if (processes.length === 0) {
    showNotification("Please add processes before starting simulation", "error");
    return;
  }
  
  simulationIndex = 0;
  currentTime = 0;
  completedCount = 0;
  ganttData = [];

  const cpuDisplay = document.getElementById("cpu");
  cpuDisplay.classList.add('active');
  cpuDisplay.querySelector('.cpu-status').textContent = "Initializing...";
  
  document.getElementById("logBox").innerHTML = "";
  document.getElementById("reportBox").innerHTML = "";
  document.getElementById("ganttBox").innerHTML = "";

  let algo = document.getElementById("algorithm").value;
  let queue = processes.map(p => ({ ...p }));

  updateStats();
  showNotification("Simulation started", "success");

  if (algo === "sjf") queue.sort((a, b) => a.burst - b.burst);
  if (algo === "priority") queue.sort((a, b) => a.priority - b.priority);

  if (algo === "rr") {
    let tq = parseInt(document.getElementById("timeQuantum").value);
    if (!tq || tq <= 0) {
      showNotification("Please enter a valid time quantum for Round Robin", "error");
      cpuDisplay.classList.remove('active');
      cpuDisplay.querySelector('.cpu-status').textContent = "Idle";
      return;
    }
    roundRobin(queue, tq);
  } else {
    runSequential(queue);
  }
}

function runSequential(queue) {
  if (queue.length === 0) {
    generateReport();
    return;
  }

  let p = queue.shift();
  let remaining = p.burst;
  const logBox = document.getElementById("logBox");
  const cpuDisplay = document.getElementById("cpu");

  let startTime = currentTime;

  cpuDisplay.querySelector('.cpu-status').textContent = `Executing ${p.name}`;

  interval = setInterval(() => {
    if (!isPaused) {
      remaining--;
      updateProgress(p, remaining);
      
      const logEntry = document.createElement('p');
      logEntry.textContent = `[${currentTime}] ${p.name} executing... Remaining: ${remaining}ms`;
      logBox.appendChild(logEntry);
      logBox.scrollTop = logBox.scrollHeight;
      
      currentTime++;
      updateStats();

      if (remaining <= 0) {
        clearInterval(interval);
        completedCount++;
        updateStats();
        
        cpuDisplay.querySelector('.cpu-status').textContent = `${p.name} Completed`;
        
        const completeEntry = document.createElement('p');
        completeEntry.className = 'highlight';
        completeEntry.textContent = `[${currentTime}] ${p.name} finished execution`;
        logBox.appendChild(completeEntry);
        
        ganttData.push({
          name: p.name,
          start: startTime,
          finish: currentTime,
          color: colors[processes.findIndex(x => x.name === p.name) % colors.length]
        });
        setTimeout(() => runSequential(queue), 500);
      }
    }
  }, 1000);
}

function roundRobin(queue, tq) {
  const logBox = document.getElementById("logBox");
  const cpuDisplay = document.getElementById("cpu");
  let n = queue.length;
  simulationIndex = 0;

  function step() {
    if (queue.every(p => p.remaining <= 0)) {
      generateReport();
      return;
    }

    let p = queue[simulationIndex % n];
    simulationIndex++;

    if (p.remaining > 0) {
      cpuDisplay.querySelector('.cpu-status').textContent = `Executing ${p.name}`;

      let runTime = Math.min(tq, p.remaining);
      let startTime = currentTime;

      let counter = 0;
      interval = setInterval(() => {
        if (!isPaused) {
          counter++;
          p.remaining--;
          updateProgress(p, p.remaining);
          
          const logEntry = document.createElement('p');
          logEntry.textContent = `[${currentTime}] ${p.name} executing... Remaining: ${p.remaining}ms`;
          logBox.appendChild(logEntry);
          logBox.scrollTop = logBox.scrollHeight;
          
          currentTime++;
          updateStats();

          if (counter >= runTime) {
            clearInterval(interval);
            if (p.remaining <= 0) {
              completedCount++;
              updateStats();
              
              const completeEntry = document.createElement('p');
              completeEntry.className = 'highlight';
              completeEntry.textContent = `[${currentTime}] ${p.name} finished execution`;
              logBox.appendChild(completeEntry);
            }
            ganttData.push({
              name: p.name,
              start: startTime,
              finish: currentTime,
              color: colors[processes.findIndex(x => x.name === p.name) % colors.length]
            });
            setTimeout(step, 500);
          }
        }
      }, 1000);
    } else {
      step();
    }
  }
  step();
}

function updateProgress(p, remaining) {
  let index = processes.findIndex(x => x.name === p.name);
  if (index >= 0) {
    const progress = document.getElementById(`progress-${index}`);
    if (progress) {
      const percent = ((p.burst - remaining) / p.burst) * 100;
      progress.style.width = `${percent}%`;
    }
  }
}

function pauseResume() {
  isPaused = !isPaused;
  const btn = document.getElementById("pauseBtn");
  btn.textContent = isPaused ? "Resume" : "Pause";
  showNotification(isPaused ? "Simulation paused" : "Simulation resumed", "success");
}

function resetSimulation() {
  clearInterval(interval);
  processes = [];
  simulationIndex = 0;
  isPaused = false;
  currentTime = 0;
  ganttData = [];
  completedCount = 0;
  
  document.getElementById("processList").innerHTML = '<li style="text-align: center; color: #737373;">No processes added yet</li>';
  document.getElementById("cpu").classList.remove('active');
  document.getElementById("cpu").querySelector('.cpu-status').textContent = "Idle";
  document.getElementById("logBox").innerHTML = "";
  document.getElementById("reportBox").innerHTML = "";
  document.getElementById("ganttBox").innerHTML = "";
  document.getElementById("pauseBtn").textContent = "Pause";
  
  updateStats();
  showNotification("Simulation reset successfully", "success");
}

function generateReport() {
  const reportBox = document.getElementById("reportBox");
  const ganttBox = document.getElementById("ganttBox");
  const cpuDisplay = document.getElementById("cpu");

  cpuDisplay.querySelector('.cpu-status').textContent = "All Processes Completed";
  showNotification("Simulation completed successfully", "success");

  let totalWT = 0, totalTAT = 0;
  const reportHTML = ['<table class="report-table"><thead><tr><th>Process</th><th>Burst Time</th><th>Start Time</th><th>Finish Time</th><th>Waiting Time</th><th>Turnaround Time</th></tr></thead><tbody>'];

  ganttData.forEach(g => {
    const p = processes.find(x => x.name === g.name);
    const wt = g.start;
    const tat = g.finish;
    totalWT += wt;
    totalTAT += tat;
    reportHTML.push(`<tr>
      <td><strong>${g.name}</strong></td>
      <td>${p.burst}ms</td>
      <td>${g.start}</td>
      <td>${g.finish}</td>
      <td>${wt}</td>
      <td>${tat}</td>
    </tr>`);
  });

  reportHTML.push('</tbody></table>');
  reportHTML.push(`<div class="metric"><span class="metric-label">Average Waiting Time:</span><span class="metric-value">${(totalWT / ganttData.length).toFixed(2)}ms</span></div>`);
  reportHTML.push(`<div class="metric"><span class="metric-label">Average Turnaround Time:</span><span class="metric-value">${(totalTAT / ganttData.length).toFixed(2)}ms</span></div>`);
  reportBox.innerHTML = reportHTML.join('');

  const totalTime = ganttData[ganttData.length - 1].finish;
  const ganttHTML = ['<div class="gantt-chart">'];
  ganttData.forEach(g => {
    const width = ((g.finish - g.start) / totalTime) * 100;
    ganttHTML.push(`<div class="gantt-block" style="width:${width}%; background:${g.color}" title="${g.name}: ${g.start}-${g.finish}">${g.name}</div>`);
  });
  ganttHTML.push('</div>');
  ganttBox.innerHTML = ganttHTML.join('');
  
  setTimeout(() => {
    cpuDisplay.classList.remove('active');
  }, 2000);
}

function showNotification(message, type) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;
  notification.textContent = message;
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

updateStats();
renderProcessList();