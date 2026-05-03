/************************************************
 * ClipReportSample.js
 * Created at 2021. 1. 10. 오전 12:24:42.
 *
 * @author You Minsang
 ************************************************/

/*
 * "연동" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var button = e.control;
	
	// 디자인 편집기에서 UDC의 앱속성을 확인해주십시오.
	var report = app.lookup("cmnreportemb1");
	
//    var filePath = "표준화서식01_서비스_이용_확인서.crf";
//	var data = {
//        TRPR_NM : "TR33033",
//	};
//	
//	report.setAppProperty("filePath", filePath);
//	report.setAppProperty("data", data);
	
	
	report.setReportParam();
}
