let bookedSeats = JSON.parse(localStorage.getItem("bookedSeats")) || [];

const cabins = {
    "First Class": { rows: [1, 5], seats: ["A","B","C","D"] },
    "Business": { rows: [6, 15], seats: ["A","B","C","D","E"] },
    "Economy": { rows: [16, 30], seats: ["A","B","C","D","E","F"] }
};

function generatePNR() {
    return "SKY" + Math.floor(100000 + Math.random() * 900000);
}

function seatType(letter, cabinSeats) {
    if (letter === cabinSeats[0] || letter === cabinSeats[cabinSeats.length-1]) return "window";
    if (cabinSeats.length === 6 && (letter === "C" || letter === "D")) return "aisle";
    if (cabinSeats.length === 5 && (letter === "C")) return "aisle";
    if (cabinSeats.length === 4 && (letter === "B" || letter === "C")) return "aisle";
    return "middle";
}

function rowPrice(row){
    if(row <= 5) return 150000;
    if(row <= 15) return 80000;
    return 0;
}

function assignSeat(seatClass, preference) {
    const cabin = cabins[seatClass];
    for (let r = cabin.rows[0]; r <= cabin.rows[1]; r++) {
        for (let l of cabin.seats) {
            const seatNo = r + l;
            if (bookedSeats.includes(seatNo)) continue;

            const type = seatType(l, cabin.seats);
            if (preference === "any" || type === preference) {
                bookedSeats.push(seatNo);
                localStorage.setItem("bookedSeats", JSON.stringify(bookedSeats));
                return seatNo;
            }
        }
    }
    return null;
}

document.getElementById("bookingForm").addEventListener("submit", function(e){
    e.preventDefault();

    const name = document.getElementById("name").value;
    const passengerType = document.getElementById("passengerType").value;
    const seatPref = document.getElementById("seatPreference").value;
    const seatClass = document.getElementById("class").value;
    const from = document.getElementById("from").value;
    const to = document.getElementById("to").value;
    const date = document.getElementById("date").value;
    const tripType = document.getElementById("tripType").value;
    const promo = document.getElementById("promo").value.toUpperCase();

    if(from === to){
        alert("Departure and destination cannot be the same.");
        return;
    }

    const seatNo = assignSeat(seatClass, seatPref);
    if(!seatNo){
        alert("No available seats for selected preference.");
        return;
    }

    let baseFare = passengerType === "child" ? 85000 : 90000;
    let classPrice = seatClass === "Business" ? 300000 : seatClass === "First Class" ? 600000 : 0;
    let distanceCharge = (["london","nairobi", "Ghana", "Togo" , "Canada" , "Italy" , "China" , "India" , "Dubai" ,  "Seychelles" , "United States"].includes(to.toLowerCase())) ? 9000000 : 1500000;
    let total = baseFare + classPrice + distanceCharge + rowPrice(parseInt(seatNo));

    if(tripType === "return") total *= 2 * 0.9;
    if(promo === "SKY10") total *= 0.9;
    if(promo === "FLY20") total *= 0.8;

    const ticketData = {
        pnr: generatePNR(),
        from,
        to,
        date,
        tripType,
        seatClass,
        passengers: [
            { name, type: passengerType, seat: seatNo, seatPref }
        ],
        total
    };

    localStorage.setItem("ticketData", JSON.stringify(ticketData));
    window.location.href = "ticket.html";
});