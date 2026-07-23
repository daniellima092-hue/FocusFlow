"use strict";

/* ==========================================================
   CLASSE TASK
========================================================== */

class Task {

    constructor(id, title, completed = false) {

        this.id = id;
        this.title = title;
        this.completed = completed;

    }

    toggle() {

        this.completed = !this.completed;

    }

}

/* ==========================================================
   TASK REPOSITORY
========================================================== */

class TaskRepository {

    constructor(storageKey = "focusflow-tasks") {

        this.storageKey = storageKey;

    }

    getAll() {

        const data = JSON.parse(
            localStorage.getItem(this.storageKey)
        );

        if (!data) {

            return [];

        }

        return data.map(task =>
            new Task(
                task.id,
                task.title,
                task.completed
            )
        );

    }

    save(tasks) {

        localStorage.setItem(
            this.storageKey,
            JSON.stringify(tasks)
        );

    }

}

/* ==========================================================
   SETTINGS REPOSITORY
========================================================== */

class SettingsRepository {

    constructor(storageKey = "focusflow-settings") {

        this.storageKey = storageKey;

    }

    load() {

        const defaults = {

            focusMinutes:25,
            breakMinutes:5

        };

        const settings = JSON.parse(
            localStorage.getItem(this.storageKey)
        );

        return {

            ...defaults,
            ...settings

        };

    }

    save(settings){

        localStorage.setItem(

            this.storageKey,

            JSON.stringify(settings)

        );

    }

}

/* ==========================================================
   COUNTDOWN TIMER
========================================================== */

class CountdownTimer {

    constructor(onTick,onFinish){

        this.onTick=onTick;

        this.onFinish=onFinish;

        this.remainingSeconds=0;

        this.interval=null;

        this.running=false;

    }

    set(seconds){

        this.pause();

        this.remainingSeconds=seconds;

        this.onTick(this.remainingSeconds);

    }

    start(){

        if(this.running){

            return;

        }

        this.running=true;

        this.interval=setInterval(()=>{

            this.remainingSeconds--;

            this.onTick(this.remainingSeconds);

            if(this.remainingSeconds<=0){

                this.pause();

                this.onFinish();

            }

        },1000);

    }

    pause(){

        clearInterval(this.interval);

        this.interval=null;

        this.running=false;

    }

    reset(seconds){

        this.pause();

        this.set(seconds);

    }
}

/* ==========================================================
   ALARM PLAYER
========================================================== */

class AlarmPlayer {

    constructor() {

        this.audioContext = null;

    }

    play() {

        const AudioContextClass =
            window.AudioContext ||
            window.webkitAudioContext;

        if (!AudioContextClass) {

            return;

        }

        if (!this.audioContext) {

            this.audioContext =
                new AudioContextClass();

        }

        const oscillator =
            this.audioContext.createOscillator();

        const gain =
            this.audioContext.createGain();

        oscillator.type = "sine";
        oscillator.frequency.value = 880;

        gain.gain.value = 0.2;

        oscillator.connect(gain);

        gain.connect(
            this.audioContext.destination
        );

        oscillator.start();

        oscillator.stop(
            this.audioContext.currentTime + 0.3
        );

    }

}

/* ==========================================================
   VIEW
========================================================== */

class PomodoroView {

    constructor() {

        this.modeLabel =
            document.getElementById("modeLabel");

        this.timerDisplay =
            document.getElementById("timerDisplay");

        this.startButton =
            document.getElementById("startButton");

        this.resetButton =
            document.getElementById("resetButton");

        this.settingsButton =
            document.getElementById("settingsButton");

        this.settingsDialog =
            document.getElementById("settingsDialog");

        this.settingsForm =
            document.getElementById("settingsForm");

        this.closeDialogButton =
            document.getElementById("closeDialogButton");

        this.focusMinutes =
            document.getElementById("focusMinutes");

        this.breakMinutes =
            document.getElementById("breakMinutes");

        this.taskForm =
            document.getElementById("taskForm");

        this.taskInput =
            document.getElementById("taskInput");

        this.taskList =
            document.getElementById("taskList");

        this.sessionsCounter =
            document.getElementById("sessionsCounter");

        this.tasksCounter =
            document.getElementById("tasksCounter");

        this.themeButton =
        document.getElementById("themeButton");
    }

    renderTime(seconds) {

        const minutes =
            Math.floor(seconds / 60);

        const secs =
            seconds % 60;

        this.timerDisplay.textContent =
            `${String(minutes).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;

    }

    renderMode(mode) {

        this.modeLabel.textContent =
            mode === "focus"
                ? "Sessão de foco"
                : "Descanso";

    }

    renderButton(running) {

        this.startButton.textContent =
            running
                ? "Pausar"
                : "Iniciar";

    }

    renderSessions(count) {

        this.sessionsCounter.textContent = count;

    }

    renderCompletedTasks(count) {

        this.tasksCounter.textContent = count;

    }

    renderSettings(settings) {

        this.focusMinutes.value =
            settings.focusMinutes;

        this.breakMinutes.value =
            settings.breakMinutes;

    }

    getSettings() {

        return {

            focusMinutes:Number(
                this.focusMinutes.value
            ),

            breakMinutes:Number(
                this.breakMinutes.value
            )

        };

    }

    renderTasks(tasks) {

        this.taskList.innerHTML = "";

        tasks.forEach(task => {

            const li =
                document.createElement("li");

            li.className =
                task.completed
                    ? "task completed"
                    : "task";

            li.innerHTML = `

                <div class="task-left">

                    <input
                        type="checkbox"
                        ${task.completed ? "checked" : ""}
                    >

                    <span>${task.title}</span>

                </div>

                <button
                    class="delete-button">

                    🗑

                </button>

            `;

            const checkbox =
                li.querySelector("input");

            checkbox.addEventListener(

                "change",

                () => this.onToggle(task.id)

            );

            const removeButton =
                li.querySelector("button");

            removeButton.addEventListener(

                "click",

                () => this.onDelete(task.id)

            );

            this.taskList.appendChild(li);

        });

    }

}

/* ==========================================================
   CONTROLLER
========================================================== */

class PomodoroController {

    constructor(view, timer, alarm, taskRepository, settingsRepository) {

        this.view = view;

        this.timer = timer;

        this.alarm = alarm;

        this.taskRepository = taskRepository;

        this.settingsRepository = settingsRepository;

        this.tasks =
            this.taskRepository.getAll();

        this.settings =
            this.settingsRepository.load();

        this.mode = "focus";

        this.sessions = Number(
            localStorage.getItem("focusflow-sessions")
        ) || 0;

    }

    initialize() {

        this.view.renderSettings(
            this.settings
        );

        this.view.renderTasks(
            this.tasks
        );

        this.view.renderSessions(
            this.sessions
        );

        this.updateCompletedTasks();

        this.view.renderMode(
            this.mode
        );

        this.timer.set(
            this.getDuration()
        );

        this.configureEvents();

        const savedTheme =
            localStorage.getItem("focusflow-theme");
        if(savedTheme==="dark"){
            document.body.classList.add("dark");
            this.view.themeButton.textContent="☀️";
        }
    }

    configureEvents() {

        this.view.startButton.addEventListener(

            "click",

            () => {

                if (this.timer.running) {

                    this.timer.pause();

                    this.view.renderButton(false);

                } else {

                    this.timer.start();

                    this.view.renderButton(true);

                }

            }

        );

        this.view.themeButton.addEventListener(
            "click",
            () => this.toggleTheme()

        );

        this.view.resetButton.addEventListener(

            "click",

            () => {

                this.timer.reset(
                    this.getDuration()
                );

                this.view.renderButton(false);

            }

        );

        this.view.taskForm.addEventListener(

            "submit",

            event => {

                event.preventDefault();

                this.addTask();

            }

        );

        this.view.onToggle = id => {

            this.toggleTask(id);

        };

        this.view.onDelete = id => {

            this.removeTask(id);

        };

        this.view.settingsButton.addEventListener(

            "click",

            () => {

                this.view.settingsDialog.showModal();

            }

        );

        this.view.closeDialogButton.addEventListener(

            "click",

            () => {

                this.view.settingsDialog.close();

            }

        );

        this.view.settingsForm.addEventListener(

            "submit",

            event => {

                event.preventDefault();

                this.saveSettings();

            }

        );

    }

    addTask() {

        const title =
            this.view.taskInput.value.trim();

        if (!title) return;

        const task =
            new Task(

                Date.now(),

                title

            );

        this.tasks.push(task);

        this.persistTasks();

        this.view.taskInput.value = "";

    }

    toggleTask(id) {

        const task =
            this.tasks.find(

                task => task.id === id

            );

        if (!task) return;

        task.toggle();

        this.persistTasks();

    }

    removeTask(id) {

        this.tasks =
            this.tasks.filter(

                task => task.id !== id

            );

        this.persistTasks();

    }

    persistTasks() {

        this.taskRepository.save(

            this.tasks

        );

        this.view.renderTasks(

            this.tasks

        );

        this.updateCompletedTasks();

    }

    updateCompletedTasks() {

        const total =

            this.tasks.filter(

                task => task.completed

            ).length;

        this.view.renderCompletedTasks(total);

    }

    saveSettings() {

        this.settings =

            this.view.getSettings();

        this.settingsRepository.save(

            this.settings

        );

        this.timer.reset(

            this.getDuration()

        );

        this.view.renderButton(false);

        this.view.settingsDialog.close();

    }

    getDuration() {

        const minutes =

            this.mode === "focus"

                ? this.settings.focusMinutes

                : this.settings.breakMinutes;

        return minutes * 60;

    }

    finishCycle() {

        this.alarm.play();

        if (this.mode === "focus") {

            this.sessions++;

            localStorage.setItem(

                "focusflow-sessions",

                this.sessions

            );

            this.view.renderSessions(

                this.sessions

            );

            this.mode = "break";

        } else {

            this.mode = "focus";

        }

        this.view.renderMode(

            this.mode

        );

        this.timer.set(

            this.getDuration()

        );

        this.timer.start();

    }

    toggleTheme(){

    document.body.classList.toggle("dark");

    const dark =

        document.body.classList.contains("dark");

    this.view.themeButton.textContent =

        dark ? "☀️" : "🌙";

    localStorage.setItem(

        "focusflow-theme",

        dark ? "dark" : "light"

    );

    }

}

/* ==========================================================
   INICIALIZAÇÃO DA APLICAÇÃO
========================================================== */

const view = new PomodoroView();

const taskRepository =
    new TaskRepository();

const settingsRepository =
    new SettingsRepository();

const alarm =
    new AlarmPlayer();

let controller;

const timer =
    new CountdownTimer(

        seconds => {

            view.renderTime(seconds);

        },

        () => {

            controller.finishCycle();

        }

    );

controller =

    new PomodoroController(

        view,

        timer,

        alarm,

        taskRepository,

        settingsRepository

    );

controller.initialize();