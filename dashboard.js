let uidhientai = "";
let dulieunguoidung = null;
let thoigiandem = null;

xacthuc.onAuthStateChanged(async function (user) {
    if (!user) {
        window.location.href = "index.html";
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

    hienThiTheoVaiTro();
    docDuLieuCamBien();
    docCaiDat();

    if (dulieunguoidung.vaitro === "admin") {
        docDanhSachYeuCau();
    }
});

function dangXuat() {
    xacthuc.signOut().then(function () {
        window.location.href = "index.html";
    });
}

function hienThiTheoVaiTro() {
    const khunguser = document.getElementById("khunguser");
    const khungadmin = document.getElementById("khungadmin");
    const khungduyetadmin = document.getElementById("khungduyetadmin");

    if (dulieunguoidung.vaitro === "admin") {
        khunguser.style.display = "none";
        khungadmin.style.display = "block";
        khungduyetadmin.style.display = "block";
        return;
    }

    khunguser.style.display = "block";
    khungadmin.style.display = "none";
    khungduyetadmin.style.display = "none";

    xuLyTrangThaiYeuCau();
}

function xuLyTrangThaiYeuCau() {
    const khungguiyeucau = document.getElementById("khungguiyeucau");
    const khungtrangthaiyeucau = document.getElementById("khungtrangthaiyeucau");
    const noidung = document.getElementById("noidungtrangthaiyeucau");
    const khungotp = document.getElementById("khungotp");

    const trangthai = dulieunguoidung.trangthaiyeucau;

    if (trangthai === "none" || trangthai === "" || trangthai === undefined) {
        khungguiyeucau.style.display = "block";
        khungtrangthaiyeucau.style.display = "none";
        khungotp.style.display = "none";
    }

    if (trangthai === "cho_duyet") {
        khungguiyeucau.style.display = "none";
        khungtrangthaiyeucau.style.display = "block";
        khungotp.style.display = "none";
        noidung.innerText = "Yêu cầu nâng cấp admin đang chờ duyệt.";
    }

    if (trangthai === "tu_choi") {
        khungguiyeucau.style.display = "block";
        khungtrangthaiyeucau.style.display = "block";
        khungotp.style.display = "none";
        noidung.innerText = "Yêu cầu nâng cấp admin đã bị từ chối. Bạn có thể gửi lại yêu cầu.";
    }

    if (trangthai === "da_duyet_cho_xac_thuc") {
        khungguiyeucau.style.display = "none";
        khungtrangthaiyeucau.style.display = "block";
        khungotp.style.display = "block";
        noidung.innerText = "Yêu cầu đã được admin chấp nhận. Vui lòng nhập mã OTP.";
        batDauDemNguoc(dulieunguoidung.thoigianhethanotp);
    }

    if (trangthai === "da_nang_cap") {
        khungguiyeucau.style.display = "none";
        khungtrangthaiyeucau.style.display = "block";
        khungotp.style.display = "none";
        noidung.innerText = "Tài khoản đã được nâng cấp lên admin.";
    }
}

function docDuLieuCamBien() {
    csdl.ref("sensor").on("value", function (snapshot) {
        const dulieu = snapshot.val();

        if (!dulieu) {
            document.getElementById("trangthaiphong").innerText = "Chưa có dữ liệu";
            return;
        }

        const nhietdo = dulieu.nhietdo || 0;
        const doam = dulieu.doam || 0;
        const khigas = dulieu.khigas || 0;
        const conguoi = dulieu.conguoi || false;
        const canhbao = dulieu.canhbao || false;
        const esp = dulieu.esp || "offline";

        document.getElementById("nhietdo").innerText = nhietdo;
        document.getElementById("doam").innerText = doam;
        document.getElementById("khigas").innerText = khigas;

        document.getElementById("trangthainguoi").innerText = "Trạng thái người: " + (conguoi ? "Có người" : "Không có người");
        document.getElementById("trangthaiesp").innerText = "ESP32: " + esp;
        document.getElementById("canhbao").innerText = canhbao ? "Đang bật" : "Đang tắt";

        csdl.ref("settings").once("value").then(function (snap) {
            const caidat = snap.val() || {};

            const nguongnhietdo = caidat.nguongnhietdo || 35;
            const nguongdoam = caidat.nguongdoam || 80;
            const nguongkhigas = caidat.nguongkhigas || 700;

            const nhietdocao = nhietdo > nguongnhietdo;
            const doamcao = doam > nguongdoam;
            const khigascao = khigas > nguongkhigas;

            document.getElementById("trangthainhietdo").innerText = nhietdocao ? "Cao" : "Bình thường";
            document.getElementById("trangthaidoam").innerText = doamcao ? "Cao" : "Bình thường";
            document.getElementById("trangthaikhigas").innerText = khigascao ? "Cao" : "Bình thường";

            if (nhietdocao || doamcao || khigascao) {
                document.getElementById("trangthaiphong").innerText = conguoi ? "NGUY HIỂM: CÓ NGƯỜI" : "NGUY HIỂM: KHÔNG CÓ NGƯỜI";
                document.getElementById("trangthaiphong").className = "nguy-hiem";
            } else {
                document.getElementById("trangthaiphong").innerText = conguoi ? "BÌNH THƯỜNG: CÓ NGƯỜI" : "BÌNH THƯỜNG: KHÔNG CÓ NGƯỜI";
                document.getElementById("trangthaiphong").className = "binh-thuong";
            }
        });
    });
}

function docCaiDat() {
    csdl.ref("settings").once("value").then(function (snapshot) {
        const caidat = snapshot.val();

        if (!caidat) {
            csdl.ref("settings").set({
                nguongnhietdo: 35,
                nguongdoam: 80,
                nguongkhigas: 700,
                chedotudong: true,
                canhbaothucong: false
            });
            return;
        }

        document.getElementById("nguongnhietdo").value = caidat.nguongnhietdo || 35;
        document.getElementById("nguongdoam").value = caidat.nguongdoam || 80;
        document.getElementById("nguongkhigas").value = caidat.nguongkhigas || 700;

        capNhatHienThiNguong();
    });
}

function capNhatHienThiNguong() {
    document.getElementById("hiennguongnhietdo").innerText = document.getElementById("nguongnhietdo").value;
    document.getElementById("hiennguongdoam").innerText = document.getElementById("nguongdoam").value;
    document.getElementById("hiennguongkhigas").innerText = document.getElementById("nguongkhigas").value;
}

async function luuCaiDat() {
    const nguongnhietdo = Number(document.getElementById("nguongnhietdo").value);
    const nguongdoam = Number(document.getElementById("nguongdoam").value);
    const nguongkhigas = Number(document.getElementById("nguongkhigas").value);

    await csdl.ref("settings").update({
        nguongnhietdo: nguongnhietdo,
        nguongdoam: nguongdoam,
        nguongkhigas: nguongkhigas
    });

    ghiLog("cai_dat", "Admin cập nhật ngưỡng cảnh báo.");
    alert("Đã lưu cài đặt.");
}

async function batTatTuDong() {
    const snap = await csdl.ref("settings/chedotudong").once("value");
    const giatri = snap.val();

    await csdl.ref("settings/chedotudong").set(!giatri);
    ghiLog("dieu_khien", "Admin thay đổi chế độ tự động.");
}

async function batTatCanhBaoThuCong() {
    const snap = await csdl.ref("settings/canhbaothucong").once("value");
    const giatri = snap.val();

    await csdl.ref("settings/canhbaothucong").set(!giatri);
    ghiLog("dieu_khien", "Admin bật/tắt cảnh báo thủ công.");
}

async function resetCanhBao() {
    await csdl.ref("settings/canhbaothucong").set(false);
    await csdl.ref("sensor/canhbao").set(false);

    ghiLog("dieu_khien", "Admin reset cảnh báo.");
    alert("Đã reset cảnh báo.");
}

async function guiYeuCauAdmin() {
    const lydonangcap = document.getElementById("lydonangcap").value.trim();

    if (lydonangcap === "") {
        alert("Vui lòng nhập lý do nâng cấp admin.");
        return;
    }

    await csdl.ref("users/" + uidhientai).update({
        yeucauadmin: true,
        trangthaiyeucau: "cho_duyet",
        lydonangcap: lydonangcap
    });

    ghiLog("tai_khoan", dulieunguoidung.hoten + " gửi yêu cầu nâng cấp admin.");
    alert("Đã gửi yêu cầu nâng cấp admin.");

    location.reload();
}

function docDanhSachYeuCau() {
    csdl.ref("users").on("value", function (snapshot) {
        const danhsach = snapshot.val();
        const khung = document.getElementById("danhsachyeucau");

        khung.innerHTML = "";

        if (!danhsach) {
            khung.innerHTML = "<p>Chưa có user nào.</p>";
            return;
        }

        let coYeuCau = false;

        Object.keys(danhsach).forEach(function (uid) {
            const nguoidung = danhsach[uid];

            if (nguoidung.trangthaiyeucau === "cho_duyet") {
                coYeuCau = true;

                const div = document.createElement("div");
                div.className = "dong-yeu-cau";

                div.innerHTML = `
                    <h3>${nguoidung.hoten}</h3>
                    <p>Gmail: ${nguoidung.gmail}</p>
                    <p>SĐT: ${nguoidung.sodienthoai}</p>
                    <p>Lý do đăng ký: ${nguoidung.lydodangky}</p>
                    <p>Lý do nâng cấp: ${nguoidung.lydonangcap}</p>

                    <button class="nut-chinh" onclick="chapNhanAdmin('${uid}')">Chấp nhận</button>
                    <button class="nut-do" onclick="tuChoiAdmin('${uid}')">Từ chối</button>
                `;

                khung.appendChild(div);
            }
        });

        if (!coYeuCau) {
            khung.innerHTML = "<p>Không có yêu cầu nâng cấp admin.</p>";
        }
    });
}

function taoMaOtp() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

async function guiOtpQuaGmail(hoten, gmail, maotp) {
    const thamso = {
        hoten: hoten,
        gmail: gmail,
        maotp: maotp,
        thoigian: "120"
    };

    await emailjs.send(serviceid, templateid, thamso);
}

async function chapNhanAdmin(uid) {
    const snap = await csdl.ref("users/" + uid).once("value");
    const nguoidung = snap.val();

    if (!nguoidung) {
        alert("Không tìm thấy user.");
        return;
    }

    const maotp = taoMaOtp();
    const thoigianhethanotp = Date.now() + 120000;

    await csdl.ref("users/" + uid).update({
        trangthaiyeucau: "da_duyet_cho_xac_thuc",
        maotp: maotp,
        thoigianhethanotp: thoigianhethanotp
    });

    try {
        await guiOtpQuaGmail(nguoidung.hoten, nguoidung.gmail, maotp);
        ghiLog("tai_khoan", "Admin chấp nhận yêu cầu của " + nguoidung.hoten + " và gửi OTP.");
        alert("Đã chấp nhận và gửi OTP về Gmail user.");
    } catch (loi) {
        console.log(loi);
        alert("Đã tạo OTP nhưng gửi Gmail thất bại. Kiểm tra EmailJS.");
    }
}

async function tuChoiAdmin(uid) {
    await csdl.ref("users/" + uid).update({
        yeucauadmin: false,
        trangthaiyeucau: "tu_choi",
        maotp: "",
        thoigianhethanotp: 0
    });

    ghiLog("tai_khoan", "Admin từ chối một yêu cầu nâng cấp admin.");
    alert("Đã từ chối yêu cầu.");
}

async function xacNhanOtp() {
    const otpnhap = document.getElementById("nhapotp").value.trim();

    if (otpnhap === "") {
        alert("Vui lòng nhập mã OTP.");
        return;
    }

    const snap = await csdl.ref("users/" + uidhientai).once("value");
    const nguoidung = snap.val();

    if (Date.now() > nguoidung.thoigianhethanotp) {
        alert("Mã OTP đã hết hạn.");
        document.getElementById("nutguilaiotp").style.display = "inline-block";
        return;
    }

    if (otpnhap !== nguoidung.maotp) {
        alert("Mã OTP không chính xác.");
        return;
    }

    await csdl.ref("users/" + uidhientai).update({
        vaitro: "admin",
        yeucauadmin: false,
        trangthaiyeucau: "da_nang_cap",
        maotp: "",
        thoigianhethanotp: 0
    });

    ghiLog("tai_khoan", nguoidung.hoten + " xác thực OTP thành công và được nâng cấp admin.");

    alert("Xác thực thành công. Tài khoản đã được nâng cấp lên admin.");
    location.reload();
}

function batDauDemNguoc(thoigianhethanotp) {
    const demnguoc = document.getElementById("demnguoc");
    const nutguilaiotp = document.getElementById("nutguilaiotp");

    if (thoigiandem) {
        clearInterval(thoigiandem);
    }

    thoigiandem = setInterval(function () {
        const conlai = Math.floor((thoigianhethanotp - Date.now()) / 1000);

        if (conlai <= 0) {
            clearInterval(thoigiandem);
            demnguoc.innerText = "0";
            nutguilaiotp.style.display = "inline-block";
        } else {
            demnguoc.innerText = conlai;
            nutguilaiotp.style.display = "none";
        }
    }, 1000);
}

async function guiLaiOtp() {
    const snap = await csdl.ref("users/" + uidhientai).once("value");
    const nguoidung = snap.val();

    if (nguoidung.trangthaiyeucau !== "da_duyet_cho_xac_thuc") {
        alert("Bạn chưa được admin chấp nhận yêu cầu.");
        return;
    }

    const maotp = taoMaOtp();
    const thoigianhethanotp = Date.now() + 120000;

    await csdl.ref("users/" + uidhientai).update({
        maotp: maotp,
        thoigianhethanotp: thoigianhethanotp
    });

    try {
        await guiOtpQuaGmail(nguoidung.hoten, nguoidung.gmail, maotp);
        alert("Đã gửi lại OTP về Gmail.");
        batDauDemNguoc(thoigianhethanotp);
    } catch (loi) {
        console.log(loi);
        alert("Gửi lại OTP thất bại.");
    }
}

function ghiLog(loai, noidung) {
    csdl.ref("logs").push({
        loai: loai,
        noidung: noidung,
        thoigian: new Date().toLocaleString("vi-VN")
    });
}