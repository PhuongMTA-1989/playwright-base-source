# _demo-playwright

## Tạo kịch bản cho video demo Playwright code gen.
Tôi có sẵn video cho flow đăng ký, order

## Steps:
### Getting Started with Code Generation in Playwright
- run `npx playwright codegen https://dummy-demo-njndex.web.app/`
- Mở màn hình codegen:2 window, window1 là browser, window 2 là codegen inspector.
- giới thiệu locator inspector, cách chọn locator.
### Sign up
- Thực hiện điều hướng tới trang đăng ký
- Nhập liệu vào form đăng ký 
- Nhấn nút đăng ký
- Chờ cho đến khi đăng ký thành công.
- điều hướng tới trang Profile sau khi đăng ký thành công.
- Thực hiện các assertion để kiểm tra page heading và các trường đã nhập hiển thị đúng trên trang Profile.
### Login
- Thực hiện đăng xuất và điều hướng về trang đăng nhập.
- Thực hiện đăng nhập với tài khoản vừa đăng ký.
- Tiếp tục điều hướng tới trang Profile sau khi đăng nhập thành công
- Thực hiện các assertion để kiểm tra page heading và các trường đã nhập hiển thị đúng trên trang Profile.

## Order 
- Tiến hành điều hướng tới trang Shopping.
- Chọn sản phẩm đầu tiên trong danh sách để điều hướng tới trang chi tiết sản phẩm.
- Nhập số lượng sản phẩm sau đó nhấn thêm vào giỏ hàng.
## Order:Cart
- Điều hướng tới trang giỏ hàng
- Kiểm tra xem sản phẩm đã được thêm vào giỏ hàng chính xác, đúng số lượng chưa?
- nhấn nút checkout để tiến hành thanh toán.
## checkout
- Kiểm tra số lượng sẩm phẩm hiển thị đúng chưa.
## checkout Delivery Address
- Tạo thông tin Delivery Address và nhấn nút tiếp tục.
- Nhập thông tin địa chỉ giao hàng và nhấn nút tiếp tục.
- Thực hiện các assertion để kiểm tra xem thông tin địa chỉ giao hàng đã nhập hiển thị đúng
- Chọn phương thức thanh toán là COD (Cash on Delivery).
- Nhấn nút "place order" để hoàn tất đơn hàng.
## My Orders
- Điều hướng tới trang "My Orders".
- Kiểm tra xem đơn hàng đã được tạo thành công và hiển thị đúng thông tin
- Thực hiện các assertion để kiểm tra xem đơn hàng đã được tạo thành công và hiển thị đúng thông tin.
- Kiểm tra xem đơn hàng có trạng thái "Pending" hay không.
- Kiểm tra xem đơn hàng có hiển thị đúng số lượng sản phẩm đã đặt
- Kiểm tra xem đơn hàng có hiển thị đúng tổng giá trị của đơn hàng.