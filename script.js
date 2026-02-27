const gamefeild = document.querySelector(".gamefeild")
const startbtn = document.querySelector(".btn")
const modal = document.querySelector(".modal")
const startgamemodal = document.querySelector(".startgame")
const gameovermodal = document.querySelector(".gameover")
const restartgamebtn = document.querySelector(".restartgame")
const pausegamebtn = document.querySelector(".pausebtn")
const highscoreElement = document.querySelector("#high-score")
const scoreElement = document.querySelector("#score")
const timeElement = document.querySelector("#gtime")

const bgMusic = new Audio('src/gamesounds/bgmusic.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.13;
const gameoverMusic = [
 new Audio('/src/gamesounds/modi-ji-bhojyam.mp3'),
 new Audio('/src/gamesounds/in-nomine-patris.mp3'),

]

let randomgameoverMusic = null;

gameoverMusic.forEach(music => {
  music.volume = 0.3;
  music.preload = "auto";
} )

const foodMusic = [
  new Audio('src/gamesounds/gopgopgop.mp3'),
  new Audio('src/gamesounds/tehelka-omlette.mp3'),
  new Audio('src/gamesounds/le-beta.mp3'),
  new Audio('src/gamesounds/wowkyaladka.mp3'),
]

let randomfoodMusic = null;
foodMusic.forEach(music => {
  music.volume = 0.25;
  music.preload = "auto";
//  randomfoodMusic.currentTime = 0;

} )
const blockHeight = 50
const blockWidth = 50

const rows = Math.floor(gamefeild.clientHeight / blockHeight)
const cols = Math.floor(gamefeild.clientWidth / blockWidth)

let ispaused = false;
let volumecontroller = document.getElementById("volumecontroll");
volumecontroller.addEventListener("input", function() {
  const volume = volumecontroller.value / 100;
  bgMusic.volume =  volume * 0.15;
  gameoverMusic.forEach(music => {
    music.volume = volume * 0.25;
  music.preload = "auto";

  })
  foodMusic.forEach(music => {
    music.volume = volume * 0.25;
  music.preload = "auto";

  })
})
let ismuted = false;
let volumeicon = document.getElementById("volumeicon");

volumeicon.addEventListener("click",  () => {
  if(!ismuted) {
       volumecontroller.value = 0;
       volumeicon.classList.remove("ri-volume-up-fill")
       volumeicon.classList.add("ri-volume-mute-fill")
       bgMusic.volume = 0
       foodMusic.forEach(music => {
        music.volume = 0
       })

       ismuted = true;
  } else {
    volumecontroller.value = 100;
    const volume = 1;
      bgMusic.volume = volume * 0.25;
      foodMusic.forEach(music => {
        music.volume = volume * 0.15;
      })

    volumeicon.classList.remove("ri-volume-mute-fill")
      volumeicon.classList.add("ri-volume-up-fill")
      ismuted = false;
  }
})

let score = 0;
let highscore = localStorage.getItem("highscore") || 0;
let gametime = '00-00'
let blocks = []
let snake = [{x:1, y:3}]
let direction = "right" // must be let if you change later
let intervalId = null
let timeintervalId = null;
let food = {x:Math.floor(Math.random() * rows), y:Math.floor(Math.random() * cols)}

highscoreElement.innerText = ` ${highscore}`

for(let row = 0; row < rows; row++){
  for(let col = 0; col < cols; col++){
    const block = document.createElement('div')
    block.classList.add("block")
    gamefeild.appendChild(block)
    blocks[`${row}-${col}`] = block
  }
}


function render(){
    let head = null

    blocks[`${food.x}-${food.y}`].classList.add("food")

 if(direction === "left") {
  head = { x: snake[0].x, y: snake[0].y - 1}
 } else if (direction === "right"){
  head = { x: snake[0].x, y: snake[0].y + 1}

 } else if (direction === "down") {
  head = { x: snake[0].x + 1, y: snake[0].y}

 } else if (direction === "up") {
  head = { x: snake[0].x - 1, y: snake[0].y }

 }

 const isCollised = snake.some(segment => segment.x === head.x && segment.y === head.y)
 if (head.x < 0 || head.x >= rows || head.y < 0 || head.y >= cols || isCollised){
      clearInterval(intervalId)
      // randomfoodMusic.pause();
      // randomfoodMusic.currentTime = 0;
      bgMusic.pause()
      // randomfoodMusic.pause()
     const randomIndex = Math.floor(Math.random() * gameoverMusic.length);
      randomgameoverMusic = gameoverMusic[randomIndex];
        randomgameoverMusic.play();
     randomgameoverMusic.currentTime = 0;
   

      modal.style.display = "flex"
      startgamemodal.style.display = "none"
      gameovermodal.style.display = "flex"
      // clearInterval(timeintervalId)
}

if(head.x === food.x && head.y === food.y) {
    blocks[`${food.x}-${food.y}`].classList.remove("food");
    let isTouching = true;
let randomFoodIndex = Math.floor(Math.random() * foodMusic.length);
      randomfoodMusic = foodMusic[randomFoodIndex];
     randomfoodMusic.play();
     randomfoodMusic.currentTime = 0;
 setTimeout(() => {
    randomfoodMusic.pause();
     randomfoodMusic.currentTime = 0;
   }, 1500);

     

    while(isTouching) {
        // 1. Naya random coordinate banao
        let newX = Math.floor(Math.random() * rows);
        let newY = Math.floor(Math.random() * cols);

        // 2. Check karo kya ye naya coordinate snake ki body mein hai?
        // Hint: .some() method best rahega yahan
        const isOnBody = snake.some(segment => segment.x === newX && segment.y === newY);

        if(!isOnBody) {
            // 3. Agar body pe nahi hai, toh food update karo aur loop roko
            food = { x: newX, y: newY };
            isTouching = false;
        }
    }

    blocks[`${food.x}-${food.y}`].classList.add("food");
    // ... baki score wala logic


  snake.unshift(head)
  score += 10
  scoreElement.innerText = ` ${score}`

  if(score > highscore){
    highscore = score
    localStorage.setItem("highscore", highscore.toString())
  }

}

// head direction 
snake.forEach((segment, index) => {
    const block = blocks[`${segment.x}-${segment.y}`];
    
    if (index === 0) {
        // Purani sari rotation classes hatao
        block.classList.remove("up", "down", "left", "right");
        
        // Nayi head class aur direction class lagao
        block.classList.add("snake-head");
        block.classList.add(direction); // direction variable "up", "down" etc. hai
    } else {
        block.classList.add("filled");
    }
});

  // clear old
  snake.forEach(segment => {
     blocks[`${segment.x}-${segment.y}`].classList.remove("filled")
     blocks[`${segment.x}-${segment.y}`].classList.remove("headdesign")
   
  })

  snake.unshift(head)
  snake.pop()

  snake.forEach((segment, index) => {
    if(index === 0) {
     blocks[`${segment.x}-${segment.y}`].classList.add("headdesign")

    }else {
     blocks[`${segment.x}-${segment.y}`].classList.add("filled")
    }
    })
}

// intervalId = setInterval(() => {

//   render()
// }, 400)

 var mode = "medium";
   
startbtn.addEventListener("click",function () {
  modal.style.display = "none"
    bgMusic.play().catch((error) => { 
      console.log("browser ne roka", error);
    });
      

if(mode = 'easy') {
    intervalId = setInterval(() => {
    render()
  }, 300);
} else if (mode = 'medium') {
    intervalId = setInterval(() => {
    render()
  }, 100);
}
  
  timeintervalId = setInterval(() => {
    let [min,sec] = gametime.split("-").map(Number)
    if(sec == 59){
      min += 1;
      sec = 0
    } else {
      sec += 1;
    }

    gametime = `${min}-${sec}`
    console.log(gametime);
    
    timeElement.innerText = ` ${gametime}`
  }, 1000);
})


pausegamebtn.addEventListener("click", function() {
  console.log("hello");
  if(!ispaused) {
     clearInterval(intervalId);
     clearInterval(timeintervalId)
     ispaused =  true
  } else if (ispaused) {
    timeintervalId = setInterval(() => {
       let [min,sec] = gametime.split("-").map(Number)
    if(sec == 59){
      min += 1;
      sec = 0
    } else {
      sec += 1;
    }

    gametime = `${min}-${sec}`
    timeElement.innerText = ` ${gametime}`

    },1000)
    intervalId = setInterval(() => {
      render()
    }, 300);
    ispaused = false;
  }
   
})
restartgamebtn.addEventListener("click", restartgame)

function restartgame () {
    blocks[`${food.x}-${food.y}`].classList.remove("food")
    randomgameoverMusic.pause();
     randomgameoverMusic.currentTime = 0;

     bgMusic.play();
  
  for (let key in blocks){
    blocks[key].classList.remove("filled")
     blocks[key].classList.remove("headdesign")

  }
  score = 0;
 gametime = '00-00'
 direction = "down"
  modal.style.display = "none"
  snake = [{x:1, y:3}]
 food = {x:Math.floor(Math.random() * rows), y:Math.floor(Math.random() * cols)}
 intervalId = setInterval(() => {
    render()
  }, 300);
}
addEventListener("keydown", function(e) {
  if(e.key === "ArrowUp" && direction !== "down") {
    direction = "up"
  } else if(e.key === "ArrowDown" && direction !== "up"){
    direction = "down"
  } else if(e.key === "ArrowLeft" && direction !== "right"){
    direction = "left"
  }else if(e.key === "ArrowRight" && direction !== "left"){
    direction = "right"
  }
})

// mobile touch response and game controll 
gamefeild.addEventListener("touchstart", function(e) {
  const touch = e.touches[0];

  const rect = gamefeild.getBoundingClientRect();

  // Touch position inside game field
  const touchX = touch.clientX - rect.left;
  const touchY = touch.clientY - rect.top;

  // Snake head pixel center
  const head = snake[0];
  const headCenterX = head.y * blockWidth + blockWidth / 2;
  const headCenterY = head.x * blockHeight + blockHeight / 2;

  const diffX = touchX - headCenterX;
  const diffY = touchY - headCenterY;

  // Decide direction
  if (Math.abs(diffX) > Math.abs(diffY)) {
    // Horizontal move
    if (diffX > 0 && direction !== "left") {
      direction = "right";
    } else if (diffX < 0 && direction !== "right") {
      direction = "left";
    }
  } else {
    // Vertical move
    if (diffY > 0 && direction !== "up") {
      direction = "down";
    } else if (diffY < 0 && direction !== "down") {
      direction = "up";
    }
  }
});


// for (let rows = 0; row < rows;)






// var box = document.querySelector(".box")

// let x = 0;
// let y = 0;
// const step = 30;
// let direction = "right"

// document.addEventListener("keydown", function (e) {
//     if(e.key === "ArrowDown") {  y  += step }
//     if(e.key === "ArrowUp") {   y -= step }
//     if(e.key === "ArrowRight") {   x += step }
//     if(e.key === "ArrowLeft") {   x -= step }

//         box.style.transform = `translate(${x}px, ${y}px)`

// })

// document.addEventListener("keydown", function (e) {
//   if (e.key === "ArrowUp" && direction !== "down") {
//     direction = "up";
//   }
//   if (e.key === "ArrowDown" && direction !== "up") {
//     direction = "down";
//   }
//   if (e.key === "ArrowLeft" && direction !== "right") {
//     direction = "left";
//   }
//   if (e.key === "ArrowRight" && direction !== "left") {
//     direction = "right";
//   }
// });

