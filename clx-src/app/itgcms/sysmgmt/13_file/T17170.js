/************************************************
 * T17170.js
 * Created at 2023. 5. 15. 오전 9:52:40.
 *
 * @author LHS_0212
 ************************************************/


/*
 * "mediaType = application/json" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(e){
	var sms1 = app.lookup("sms1");
	sms1.action = "jsonData.jsp";
	sms1.method = "post";
	sms1.mediaType = "application/json";
	sms1.responseType = "filedownload";
	sms1.fallbackContentType = "application/json";
	
	sms1.addRequestData(app.lookup("dm1"));
	
	sms1.setRequestEncoder(function(api, data){
		return {
			key : "dm1",
			content : data["data"]["dm1"]
		}
	});
	
	sms1.send();
}

/*
 * "mediaType = application/x-www-form-urlencoded;simple" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var sms2 = app.lookup("sms2");
	sms2.action = "formData.jsp";
	sms2.method = "post";
	sms2.mediaType = "application/x-www-form-urlencoded;simple";
	sms2.responseType = "filedownload";
	sms2.fallbackContentType = "application/json";
	
	sms2.addRequestData(app.lookup("dm1"));
	
	sms2.send();
}
