export const leaderScore = function () {
    const leaderboardList = document.querySelector(".leaderboard__list");

    const data = JSON.parse(localStorage.getItem("leaderboard")) || [];

    if(leaderboardList && data){
        data.sort((a, b) => b.score - a.score);
    
        data.forEach(player => {
            const item = document.createElement("li");
    
            item.classList.add("leaderboard__item");
    
            item.innerHTML = `
            <span class="leaderboard__name">${player.name}</span>
            <span class="leaderboard__category">${player.category}</span>
            <span class="leaderboard__score">${player.score}</span>
        `;
    
            leaderboardList.appendChild(item);
        });
    }
}