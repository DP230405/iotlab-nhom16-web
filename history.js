let uidhientai = "";
let dulieunguoidung = null;

xacthuc.onAuthStateChanged(async function (user) {
    if (!user) {
        window.location.href = "login.html";
        return;
    }

    uidhientai = user.uid;

    const snapshot = await csdl.ref("users/" + uidhientai).once("value");
    dulieunguoidung = snapshot.val();

    if (!dulieunguoidung) {
        alert("Không tìm thấy thông tin tài khoản.");
        dangXuat();
        return;
    }

    document.getElementById("hienthivaitro").innerText = dulieunguoidung.hoten + " - " + dulieunguoidung.vaitro;

    hienThiThongTinTaiKhoan();
    docLichSu();
    veBieuDo();

    if (dulieunguoidung.vaitro === "admin") {
        document.getElementById("khungdanhsachuser").style.display = "block";
        docDanhSachUser();
    }
});

function dangXuat() {
    xacthuc.signOut().then(function () {
        window.location.href = "login.html";
    });
}

function hienThiThongTinTaiKhoan() {
    const khung = document.getElementById("thongtintaikhoan");

    khung.innerHTML = `
        <p><b>Họ tên:</b> ${dulieunguoidung.hoten}</p>
        <p><b>Gmail:</b> ${dulieunguoidung.gmail}</p>
        <p><b>Số điện thoại:</b> ${dulieunguoidung.sodienthoai}</p>
        <p><b>Vai trò:</b> ${dulieunguoidung.vaitro}</p>
        <p><b>Trạng thái yêu cầu admin:</b> ${dulieunguoidung.trangthaiyeucau}</p>
        <p><b>Lý do đăng ký:</b> ${dulieunguoidung.lydodangky}</p>
    `;
}

function docLichSu() {
    csdl.ref("logs").limitToLast(15).on("value", function (snapshot) {
        const danhsach = snapshot.val();
        const khung = document.getElementById("danhsachlog");

        khung.innerHTML = "";

        if (!danhsach) {
            khung.innerHTML = "<p>Chưa có lịch sử hoạt động.</p>";
            return;
        }

        const manglog = Object.values(danhsach).reverse();

        manglog.forEach(function (log) {
            const div = document.createElement("div");
            div.className = "dong-log";

            div.innerHTML = `
                <p><b>${log.thoigian}</b></p>
                <p>${log.noidung}</p>
                <small>Loại: ${log.loai}</small>
            `;

            khung.appendChild(div);
        });
    });
}

function docDanhSachUser() {
    csdl.ref("users").on("value", function (snapshot) {
        const danhsach = snapshot.val();
        const khung = document.getElementById("danhsachuser");

        khung.innerHTML = "";

        if (!danhsach) {
            khung.innerHTML = "<p>Chưa có tài khoản nào.</p>";
            return;
        }

        Object.keys(danhsach).forEach(function (uid) {
            const user = danhsach[uid];

            const div = document.createElement("div");
            div.className = "dong-user";

            div.innerHTML = `
                <h3>${user.hoten}</h3>
                <p>Gmail: ${user.gmail}</p>
                <p>SĐT: ${user.sodienthoai}</p>
                <p>Vai trò: ${user.vaitro}</p>
                <p>Trạng thái yêu cầu: ${user.trangthaiyeucau}</p>
            `;

            khung.appendChild(div);
        });
    });
}

function veBieuDo() {
    csdl.ref("sensor").on("value", function (snapshot) {
        const dulieu = snapshot.val();

        if (!dulieu) {
            return;
        }

        const nhietdo = dulieu.nhietdo || 0;
        const doam = dulieu.doam || 0;
        const khigas = dulieu.khigas || 0;

        const canvas = document.getElementById("bieudo");
        const ctx = canvas.getContext("2d");

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        ctx.font = "18px Times New Roman";
        ctx.fillStyle = "#1f2d3d";
        ctx.fillText("Dữ liệu cảm biến hiện tại", 20, 30);

        veCot(ctx, 80, 230, nhietdo * 4, "Nhiệt độ", nhietdo + "°C");
        veCot(ctx, 250, 230, doam * 2, "Độ ẩm", doam + "%");
        veCot(ctx, 420, 230, khigas / 8, "Khí gas", khigas + " ppm");
    });
}

function veCot(ctx, x, y, cao, ten, giatri) {
    if (cao > 180) {
        cao = 180;
    }

    ctx.fillStyle = "#87ceeb";
    ctx.fillRect(x, y - cao, 80, cao);

    ctx.fillStyle = "#38a9d6";
    ctx.fillRect(x, y - cao, 80, 8);

    ctx.fillStyle = "#1f2d3d";
    ctx.font = "15px Times New Roman";
    ctx.fillText(ten, x, y + 25);
    ctx.fillText(giatri, x, y - cao - 10);
}