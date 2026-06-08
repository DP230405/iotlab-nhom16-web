function hienDangNhap() {
    document.getElementById("khungdangnhap").style.display = "block";
    document.getElementById("khungdangky").style.display = "none";

    document.getElementById("nutdangnhap").classList.add("dang-chon");
    document.getElementById("nutdangky").classList.remove("dang-chon");
}

function hienDangKy() {
    document.getElementById("khungdangnhap").style.display = "none";
    document.getElementById("khungdangky").style.display = "block";

    document.getElementById("nutdangnhap").classList.remove("dang-chon");
    document.getElementById("nutdangky").classList.add("dang-chon");
}

async function dangNhap() {
    const gmail = document.getElementById("gmaildangnhap").value.trim();
    const matkhau = document.getElementById("matkhaudangnhap").value.trim();

    if (gmail === "" || matkhau === "") {
        alert("Vui lòng nhập đầy đủ Gmail và mật khẩu.");
        return;
    }

    try {
        await xacthuc.signInWithEmailAndPassword(gmail, matkhau);
        window.location.href = "dashboard.html";
    } catch (loi) {
        console.log("Lỗi đăng nhập chi tiết:", loi);
        alert("Đăng nhập thất bại: " + loi.code + " - " + loi.message);
    }
}

async function dangKy() {
    const hoten = document.getElementById("hoten").value.trim();
    const gmail = document.getElementById("gmaildangky").value.trim();
    const sodienthoai = document.getElementById("sodienthoai").value.trim();
    const matkhau = document.getElementById("matkhaudangky").value.trim();
    const xacnhanmatkhau = document.getElementById("xacnhanmatkhau").value.trim();
    const lydodangky = document.getElementById("lydodangky").value.trim();

    if (hoten === "" || gmail === "" || sodienthoai === "" || matkhau === "" || xacnhanmatkhau === "" || lydodangky === "") {
        alert("Vui lòng nhập đầy đủ thông tin đăng ký.");
        return;
    }

    if (matkhau !== xacnhanmatkhau) {
        alert("Mật khẩu xác nhận không khớp.");
        return;
    }

    if (matkhau.length < 6) {
        alert("Mật khẩu phải có ít nhất 6 ký tự.");
        return;
    }

    try {
        const ketqua = await xacthuc.createUserWithEmailAndPassword(gmail, matkhau);
        const uid = ketqua.user.uid;

        let vaitro = "user";

        if (gmail === gmailquantri) {
            vaitro = "admin";
        }

        await csdl.ref("users/" + uid).set({
            uid: uid,
            hoten: hoten,
            gmail: gmail,
            sodienthoai: sodienthoai,
            lydodangky: lydodangky,
            vaitro: vaitro,
            trangthai: "active",
            yeucauadmin: false,
            trangthaiyeucau: "none",
            lydonangcap: "",
            maotp: "",
            thoigianhethanotp: 0,
            ngaydangky: new Date().toLocaleString("vi-VN")
        });

        alert("Đăng ký thành công. Vui lòng đăng nhập.");
        hienDangNhap();

    } catch (loi) {
        alert("Đăng ký thất bại. Gmail có thể đã được sử dụng.");
        console.log(loi);
    }
}