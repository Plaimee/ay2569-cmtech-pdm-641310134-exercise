// alert('Hello Test Test');

// ส่วนที่ 1
const GOAL = 1000000;
const DELAY_YEARS = 6;

const FONT = "'Maitree', sans-serif";

document.fonts.load("400 20px " + FONT);
document.fonts.load("700 20px " + FONT);

const birthYearInput = document.getElementById("birthYear");
const monthlyInput = document.getElementById("monthly");
const rateInput = document.getElementById("rate");

const btnCalc = document.getElementById("btnCalc");
const btnSave = document.getElementById("btnSave");

const resultArea = document.getElementById("resultArea");
const summary = document.getElementById("summary");

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const ROW_LABELS = [
	"อายุเริ่มออม",
	"ระยะเวลาออมเงิน",
	"เก็บเดือนละ",
	"เงินต้นรวมสะสม",
	"ผลตอบแทนที่ได้",
	"ครบ 1 ล้านเมื่ออายุ"
];

// ส่วนที่ 2 ฟังก์ชันช่วยจัดการตัวเลขและเวลา
function formatMoney(number) {
	return Math.round(number).toLocaleString("th-TH");
};

function formatTime(months) {
	const yy = Math.floor(months / 12);
	const mm = months % 12; // % (Modulus) คือหารเอาเฉพาะเศษที่ได้จากการหาร
	if (mm === 0) {
		return yy + " ปี";
	};

	return yy + " ปี" + mm + " เดือน";
};

// ส่วนที่ 3 คำนวณการออมเงิน
function simulate(monthly, rate) {
	const monthlyRate = rate / 100 / 12;
	let balanceLocal = 0;
	let monthsLocalCount = 0;

	while (balanceLocal < GOAL) {
		balanceLocal = balanceLocal + balanceLocal * monthlyRate;
		balanceLocal = balanceLocal + monthly;
		monthsLocalCount = monthsLocalCount + 1;

		if (monthsLocalCount > 1200) {
			return null;
		};
	};

	return {
		months: monthsLocalCount,
		finalBalance: balanceLocal
	};
};

// ส่วนที่ 4 สร้างแผนการออมเงิน (ชุดข้อความ)
function makePlan(startAge, monthly, rate) {
	const result = simulate(monthly, rate);
	const totalSaved = monthly * result.months;

	return {
		startAge: startAge,
		months: result.months,
		monthly: monthly,
		totalSaved: totalSaved,
		profit: result.finalBalance - totalSaved,
		endAge: startAge + Math.floor(result.months / 12)
	};
};

function planToTexts(plan) {
	if (plan === null) {
		return ["-", "-", "-", "-", "-", "-"];
	};

	return  [
		plan.startAge + " ปี",
		formatTime(plan.months),
		formatMoney(plan.monthly) + " บาท",
		formatMoney(plan.totalSaved) + " บาท",
		formatMoney(plan.profit) + " บาท",
		plan.endAge + " ปี"
	];
};

// ส่วนที่ 5 กรณีที่ช้ากว่านี้ 5 ปี ผลเป็นอย่างไร
function findMonthlyForTime(startMonthly, rate, maxMonths) {
	let monthly = startMonthly;

	while (simulate(monthly, rate).months > maxMonths) {
		monthly = monthly + 1;
	};

	return monthly;
};

// ส่วนที่ 6 ดักจับการกดปุมคำนวณ
btnCalc.addEventListener("click", function() {
	const birthYear = Number(birthYearInput.value);
	const monthly = Number(monthlyInput.value);
	const rate = Number(rateInput.value);

	const currentYear = new Date().getFullYear();

	if (birthYear < 1900 || birthYear > currentYear) {
		alert("กรุณาใส่ปีเกิด ค.ศ. ให้ถูกต้อง (1900 - " + currentYear + ")");
		return;
	};

	if (monthly <= 0) {
		alert("กรุณาใส่เงินออมต่อเดือนมากกว่า 0");
		return;
	};

	if (rate < 0) {
		alert("ผลตอบแทนต้องไม่ติดลบ");
		return;
	};

	if (simulate(monthly, rate) === null) {
		alert("ต้องใช้เวลาเกิน 100 ปี ลองเพิ่มเงินออมต่อเดือนดูนะ");
		return;
	};

	const ageNow = currentYear - birthYear;
	const planNow = makePlan(ageNow, monthly, rate);

	const lateMonths = planNow.months - DELAY_YEARS * 12;
	let planLate = null;
	let message;

	if (lateMonths > 0) {
		const lateMonthly = findMonthlyForTime(monthly, rate, lateMonths);
		planLate = makePlan(ageNow + DELAY_YEARS, lateMonthly, rate);
		message = "เริ่มช้า " + DELAY_YEARS + " ปี ต้องเก็บเพิ่มเดือนละ " + formatMoney(planLate.monthly - planNow.monthly) + " บาท";
	} else {
		message = "แผนนี้ใช้เวลาไม่ถึง " + DELAY_YEARS + " ปี ถ้าเริ่มช้าจะไม่ทันที่อายุเดิม";
	};

	showTable(planNow, planLate, message);

	drawImage(rate, planNow, planLate, message);
	resultArea.hidden = false;
});

// ส่วนที่ 7 สร้างตารางเปรียบเทียบ
function showTable(planNow, planLate, message) {
	const nowTexts = planToTexts(planNow);
	const lateTexts = planToTexts(planLate);

	let html = "<table border='1' cellpadding='6'>";
	html += "<tr><th></th><th>เริ่มตอนนี้</th><th>เริ่มช้า " + DELAY_YEARS + " ปี</th></tr>";
	
	for (let i = 0; i < ROW_LABELS.length; i++) {
		html += "<tr>";
		html += "<td>" + ROW_LABELS[i] + "</td>";
		html += "<td>" + nowTexts[i] + "</td>";
		html += "<td>" + lateTexts[i] + "</td>";
		html += "</tr>";
	};

	html += "</table>";
	html += "<p><b>" + message + "</b></p>";

	summary.innerHTML = html;
};

// ส่วนที่ 8 สร้าง canvas
function drawImage(rate, planNow, planLate, message) {
	const nowTexts = planToTexts(planNow);
	const lateTexts = planToTexts(planLate);

	const colLabel = 40;
	const colNow = 330;
	const colLate = 570;

	ctx.fillStyle = "#ffffff";
	ctx.fillRect(0, 0, canvas.width, canvas.height);

	ctx.fillStyle = "#984c36";
	ctx.fillRect(0, 0, canvas.width, 90);

	ctx.fillStyle = "#ffffff";
	ctx.font = "bold 32px " + FONT;
	ctx.fillText("แผนเก็บเงิน " + formatMoney(GOAL) + " บาทแรก", 40, 45);
	ctx.font = "20px " + FONT;
	ctx.fillText("ผลตอบแทน " + rate + "% ต่อปี", 40, 75);

	ctx.fillStyle = "#333333";
	ctx.font = "bold 22px " + FONT;
	ctx.fillText("เริ่มตอนนี้", colNow, 135);
	ctx.fillText("เริ่มช้า " + DELAY_YEARS + " ปี", colLate, 135);

	ctx.strokeStyle = "#cccccc";
	ctx.beginPath();
	ctx.moveTo(40, 150);
	ctx.lineTo(canvas.width - 40, 150);
	ctx.stroke();

	ctx.font = "22px " + FONT;
	for (let i = 0; i < ROW_LABELS.length; i++) {
		const y = 185 + i * 38;
		ctx.fillText(ROW_LABELS[i], colLabel, y);
		ctx.fillText(nowTexts[i], colNow, y);
		ctx.fillText(lateTexts[i], colLate, y);
	};

	ctx.fillStyle = "#984c36";
	ctx.font = "bold 24px " + FONT;
	ctx.fillText(message, 40, 430);
};

// ส่วนที่ 9
btnSave.addEventListener("click", function() {
	const link = document.createElement('a');
	link.download = "my-first-million.png";
	link.href = canvas.toDataURL("image/png");
	link.click();
});
