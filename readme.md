# 📍 GPS FAKER

Fake GPS cho iPhone thông qua giao diện web, sử dụng:

-   🌍 Leaflet + OpenStreetMap (chọn vị trí trên bản đồ)
-   🖥 Node.js HTTP Server
-   📱 pymobiledevice3 (simulate-location qua Developer DVT)

------------------------------------------------------------------------

## 🚀 Tính năng

-   Click bản đồ để chọn tọa độ
-   Nhập LAT/LNG thủ công
-   Preset nhanh: Hà Nội, HCM, Paris, Tokyo, New York, London
-   Set GPS giả lập cho iPhone
-   Reset về GPS thật
-   Tự động detect thiết bị
-   Hiển thị trạng thái Server + iPhone
-   Log realtime

------------------------------------------------------------------------

# 📦 Yêu cầu hệ thống

## 1️⃣ macOS

Chỉ hoạt động trên macOS (do cần Developer tools của Apple)

## 2️⃣ Python 3.13

python3.13 --version

## 3️⃣ Cài pymobiledevice3

pip3 install pymobiledevice3

## 4️⃣ Node.js (\>=18)

node -v

------------------------------------------------------------------------

# 🔌 Chuẩn bị iPhone

1.  Kết nối iPhone qua cáp
2.  Trust This Computer
3.  Bật Developer Mode trên iPhone
4.  Chạy tunneld:

sudo python3.13 -m pymobiledevice3 remote tunneld

⚠️ Giữ terminal này chạy

------------------------------------------------------------------------

# 🖥 Cách chạy project

## 1️⃣ Clone hoặc tải project

git clone `<repo>`{=html} cd gps-faker

## 2️⃣ Chạy server

node server.js

Server sẽ chạy tại: http://localhost:3000

------------------------------------------------------------------------

# 📍 Cách sử dụng

### 🔹 Set GPS bằng bản đồ

-   Click vào bất kỳ điểm nào trên bản đồ
-   Nhấn "Set GPS này"

### 🔹 Nhập thủ công

-   Nhập Latitude
-   Nhập Longitude
-   Nhấn Apply

### 🔹 Reset về GPS thật

-   Nhấn "Reset về GPS thật"

------------------------------------------------------------------------

# 🔎 API Endpoints

## GET /status

Trả về trạng thái server và thiết bị

## POST /set-gps

{ "lat": 21.0285, "lng": 105.8542, "udid": "optional" }

## POST /reset-gps

{ "udid": "optional" }

------------------------------------------------------------------------

# 🛠 Cấu trúc project

gps-faker/ │ ├── index.html ├── script.js ├── style.css ├── server.js
└── README.md

------------------------------------------------------------------------

# ⚠️ Lưu ý

-   iPhone phải bật Developer Mode
-   tunneld phải đang chạy
-   Sau khi reboot iPhone cần bật lại Developer Mode

------------------------------------------------------------------------

# 🛑 Stop server

CTRL + C

Server sẽ tự reset GPS trước khi thoát.

------------------------------------------------------------------------

# 👨‍💻 Author

GPS Faker for iOS Developer Testing Built with Node.js + pymobiledevice3
