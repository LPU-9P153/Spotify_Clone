const uri = 'http://172.23.144.1:5500';

// DOM
const progressBar = document.getElementById('progressBar');
const previousBtn = document.getElementById('previousBtn');
const playBtn = document.getElementById('playBtn');
const nextBtn = document.getElementById('nextBtn');

const currentTimeEl = document.getElementById('currentTime');
const totalTimeEl = document.getElementById('totalTime');

const volumeIcon = document.getElementById('volumeIcon');
const volumeSlider = document.getElementById('volumeSlider');

// audio
let audio = new Audio();
audio.volume = 1;

// variables
let songs = [];
let cFolder;

// format time (mm:ss)
function formatTime(time) {
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
}

// get songs
async function getSongs(folder) {
    cFolder = folder;
    let req = await fetch(`${uri}/${cFolder}`);
    let res = await req.text();

    let div = document.createElement('div');
    div.innerHTML = res;

    const tags = div.getElementsByTagName('a');
    songs = [];

    for (let i = 0; i < tags.length; i++) {
        if (tags[i].href.endsWith('.mp3')) {
            songs.push(tags[i].href.split(`${cFolder}/`)[1]);
        }
    }

    const songUl = document.querySelector('#songsList');
    songUl.innerHTML = "";

    for (const song of songs) {
        songUl.innerHTML += `
            <li class="songs">
                <div class="info">
                    <span>${song.replaceAll('%20', ' ')}</span>
                </div>
            </li>`;
    }

    Array.from(songUl.getElementsByTagName("li")).forEach(li => {
        li.addEventListener('click', () => {
            playSong(li.innerText.trim());
        });
    });
}

// play song
function playSong(song) {
    audio.src = `/${cFolder}/${song}`;
    audio.play();
    playBtn.src = '/Assets/images/pause.svg';
}

// playlists
async function getPlaylists() {
    let req = await fetch(`${uri}/songs`);
    let res = await req.text();

    let div = document.createElement('div');
    div.innerHTML = res;

    let anchors = div.getElementsByTagName('a');

    for (let e of anchors) {
        if (e.href.includes('/songs/')) {
            let lists = e.href.split('/songs/')[1];

            let metaReq = await fetch(`${uri}/songs/${lists}/metadata.json`);
            let meta = await metaReq.json();

            playlist.innerHTML += `
                <div data-folder="${lists}" class="card flex flex-col">
                    <img class="banner rounded-sm" src="/Assets/banners/${lists}.jpeg">
                    <h3 class="songTitle">${meta.title}</h3>
                    <span class="singer">${meta.desc}</span>
                </div>`;
        }
    }

    Array.from(document.getElementsByClassName('card')).forEach(card => {
        card.addEventListener("click", async () => {
            await getSongs(`songs/${card.dataset.folder}`);
        });
    });
}

// controls
previousBtn.addEventListener('click', () => {
    let index = songs.indexOf(audio.src.split('/').pop());
    if (index > 0) playSong(songs[index - 1]);
});

playBtn.addEventListener('click', () => {
    if (audio.paused) {
        audio.play();
        playBtn.src = '/Assets/images/pause.svg';
    } else {
        audio.pause();
        playBtn.src = '/Assets/images/play.svg';
    }
});

nextBtn.addEventListener('click', () => {
    let index = songs.indexOf(audio.src.split('/').pop());
    if (index < songs.length - 1) playSong(songs[index + 1]);
});

// progress + time
audio.addEventListener('timeupdate', () => {
    if (!isNaN(audio.duration)) {
        const progress = (audio.currentTime / audio.duration) * 100;
        progressBar.value = progress;

        currentTimeEl.innerText = formatTime(audio.currentTime);
        totalTimeEl.innerText = formatTime(audio.duration);
    }
});

progressBar.addEventListener('input', () => {
    audio.currentTime = (progressBar.value / 100) * audio.duration;
});

// volume slider
volumeSlider.addEventListener('input', () => {
    audio.volume = volumeSlider.value;

    volumeIcon.src = audio.volume == 0
        ? '/Assets/images/mute.svg'
        : '/Assets/images/volume.svg';
});

// mute toggle
volumeIcon.addEventListener('click', () => {
    if (audio.volume > 0) {
        audio.volume = 0;
        volumeSlider.value = 0;
        volumeIcon.src = '/Assets/images/mute.svg';
    } else {
        audio.volume = 1;
        volumeSlider.value = 1;
        volumeIcon.src = '/Assets/images/volume.svg';
    }
});

// main
async function main() {
    await getPlaylists();
    await getSongs(`songs/Blue`);
}

main();
