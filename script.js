$(document).ready(function () {


    const LEVELS = [
        { bullets: 50, targets: 30, time: null },
        { bullets: 45, targets: 30, time: 60 },
        { bullets: 40, targets: 30, time: 45 },
        { bullets: 35, targets: 30, time: 30 },
    ];


    let gameActive = false;
    let currentLevel = 0;
    let score = 0;
    let bullets = 0;
    let targetsHit = 0;
    let currentTargetIndex = 0;
    let timeLeft = 0;
    let timerInterval = null;
    let highScore = 0;
    let allTargets = [];


    const $score = $('#score');
    const $level = $('#level');
    const $time = $('#time');
    const $bullets = $('#bullets');
    const $hud = $('#hud');
    const $menuOverlay = $('#menu-overlay');
    const $startMenu = $('#start-menu');
    const $gameoverMenu = $('#gameover-menu');
    const $gameoverTitle = $('#gameover-title');
    const $finalScore = $('#final-score');
    const $finalHighScore = $('#final-high-score');
    const $menuHighScore = $('#menu-high-score');
    const $timerDisplay = $('#timer-display');


    $menuHighScore.text(highScore);
    showStartMenu();


    $(document).mousemove(function (e) {
        $('.crosshair').css({
            'left': e.clientX + 'px',
            'top': e.clientY + 'px'
        });
        $('.gun-image').css({
            'left': `calc(${e.clientX}px + 5vw)`
        });
    });


    $(document).click(function (e) {
        if (!gameActive) return;
        if ($(e.target).closest('.menu-overlay, .menu-btn').length) return;

        bullets--;
        updateHUD();

        if (bullets <= 0 && targetsHit < LEVELS[currentLevel].targets) {
            gameOver(false);
        }
    });


    $(document).on('click', '.hit-box', function () {
        if (!gameActive) return;

        score++;
        targetsHit++;
        $(this).parent().hide();
        updateHUD();
        showNextTarget();

        if (targetsHit >= LEVELS[currentLevel].targets) {
            levelComplete();
        }
    });


    $(document).keydown(function (e) {
        if (e.key === 'Escape' && gameActive) {
            gameActive = false;
            if (timerInterval) clearInterval(timerInterval);

            if (confirm('Do you want to exit to the main menu?')) {
                showStartMenu();
            } else {
                gameActive = true;
                if (LEVELS[currentLevel].time !== null) {
                    startTimer();
                }
            }
        }
    });


    $('#start-btn').click(function (e) {
        e.stopPropagation();
        score = 0;
        currentLevel = 0;
        startLevel();
    });

    $('#restart-btn').click(function (e) {
        e.stopPropagation();
        score = 0;
        currentLevel = 0;
        startLevel();
    });



    function startLevel() {
        const level = LEVELS[currentLevel];
        bullets = level.bullets;
        targetsHit = 0;
        currentTargetIndex = 0;


        $menuOverlay.hide();
        $hud.show();


        if (level.time !== null) {
            timeLeft = level.time;
            $time.text(timeLeft);
            $timerDisplay.show();
        } else {
            $time.text('--');
            $timerDisplay.show();
        }


        allTargets = $('.target').toArray();
        for (let i = allTargets.length - 1; i > 0; i--) {

            const j = Math.floor(Math.random() * (i + 1));

            [allTargets[i], allTargets[j]] = [allTargets[j], allTargets[i]];
        }
        $(allTargets).hide();


        for (let i = 0; i < 3 && i < allTargets.length; i++) {
            $(allTargets[currentTargetIndex]).show();
            currentTargetIndex++;
        }

        updateHUD();
        gameActive = true;


        if (level.time !== null) {
            startTimer();
        }
    }

    function showNextTarget() {
        if (currentTargetIndex < allTargets.length) {
            $(allTargets[currentTargetIndex]).show();
            currentTargetIndex++;
        }
    }

    function startTimer() {
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(function () {
            timeLeft--;
            $time.text(timeLeft);
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                timerInterval = null;
                gameOver(false);
            }
        }, 1000);
    }

    function levelComplete() {
        gameActive = false;
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = null;

        if (currentLevel >= LEVELS.length - 1) {

            gameOver(true);
        } else {
            currentLevel++;
            setTimeout(function () {
                startLevel();
            }, 500);
        }
    }

    function gameOver(isWin) {
        gameActive = false;
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = null;
        $('.target').hide();


        let previousHighScore = highScore;
        if (score > highScore) {
            highScore = score;
        }
        if (!isWin && score > previousHighScore) {
            isWin = true;
        }


        $gameoverTitle.text(isWin ? '🎉 You Win!' : '💀 Game Over');
        $finalScore.text(score);
        $finalHighScore.text(highScore);
        $startMenu.hide();
        $gameoverMenu.show();
        $menuOverlay.show();
    }

    function showStartMenu() {
        gameActive = false;
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = null;
        $('.target').hide();
        $hud.hide();
        $menuHighScore.text(highScore);
        $startMenu.show();
        $gameoverMenu.hide();
        $menuOverlay.show();
    }

    function updateHUD() {
        $score.text(score);
        $level.text(currentLevel + 1);
        $bullets.text(bullets);
    }
});
