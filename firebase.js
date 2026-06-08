// cau hinh firebase cho he thong giam sat phong thong minh

const firebaseConfig = {
    apiKey: "AIzaSyB_zGJGfU_RnYSE-wO0ogCxbhTD7WKkNHM",
    authDomain: "iotlab-nhom16-ht-giamsat-phong.firebaseapp.com",
    databaseURL: "https://iotlab-nhom16-ht-giamsat-phong-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "iotlab-nhom16-ht-giamsat-phong",
    storageBucket: "iotlab-nhom16-ht-giamsat-phong.firebasestorage.app",
    messagingSenderId: "301850881875",
    appId: "1:301850881875:web:297c67ede2bd518061bba6",
    measurementId: "G-PZN4SE95ZW"
};

// khoi tao firebase
firebase.initializeApp(firebaseConfig);

// tao bien dung chung cho cac file khac
const xacthuc = firebase.auth();
const csdl = firebase.database();

// cau hinh emailjs de gui ma otp ve gmail
const serviceid = "gmail_nhom16";
const templateid = "template_4v3z8mm";
const publickey = "mFptn-zwVNirsJHqB";

// khoi tao emailjs
emailjs.init({
    publicKey: publickey
});

// gmail nay duoc xem la admin chinh cua he thong
// tai khoan nao dang ky bang gmail nay se tu dong co quyen admin
const gmailquantri = "admin@nhom16.com";