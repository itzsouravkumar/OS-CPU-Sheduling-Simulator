# CPU Scheduling Algorithm Simulator

An interactive web-based simulator that demonstrates how different **CPU scheduling algorithms** work in an operating system.  
Built using **HTML, CSS, and JavaScript**, this project helps visualize process execution, Gantt charts, and performance metrics like **waiting time**, **turnaround time**, and **CPU utilization**.

---

## Team Members

| Name | Register Number | Role |
|:--|:--|:--|
| **Sourav Kumar** | RA2411030010049 | FCFS Algorithm & UI Integration |
| **Vihan Tiwari** | RA2411030010048 | SJF Algorithm & Report Calculation |
| **Varun Misra** | RA2411030010052 | Round Robin Algorithm & Gantt Chart Design |

---

## Objective

To understand, implement, and visualize how different CPU scheduling algorithms manage process execution.  
The simulator allows users to:
- Add and delete processes dynamically  
- Select different scheduling algorithms  
- View real-time execution with logs  
- See Gantt charts and performance reports  

---

## Algorithms Implemented

### 1. First Come First Serve (FCFS)
- Executes processes in order of arrival.  
- Simple and easy to implement.  
- May lead to high waiting time if a long process arrives first.

### 2. Shortest Job First (SJF)
- Executes the process with the shortest burst time first.  
- Reduces average waiting time.  
- Not always practical since burst time must be known in advance.

### 3. Round Robin (RR)
- Each process gets a fixed time slice (quantum).  
- Fair for all processes and ideal for time-sharing systems.  
- Requires careful selection of time quantum.

---

## Features

✅ Add, edit, or delete processes dynamically  
✅ Choose from FCFS, SJF, or RR scheduling  
✅ Real-time execution logs with step-by-step updates  
✅ Auto-calculated metrics (Waiting Time, Turnaround Time, Throughput)  
✅ Visual Gantt chart for timeline visualization  
✅ Responsive design and clean UI  

---

## Tech Stack

- **Frontend:** HTML, CSS, JavaScript  
- **Visualization:** Custom Canvas-based Gantt Chart  
- **Logic:** Core CPU Scheduling Implementations (FCFS, SJF, RR)

