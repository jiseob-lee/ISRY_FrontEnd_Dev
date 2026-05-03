/************************************************
 * Print.js
 * Created at 2020. 4. 16. 오후 5:38:17.
 *
 * @author LHS_0212
 ************************************************/



/*
 * "다이얼로그 오픈" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var button = e.control;
	
	var properties = {width : 1024, height : 768};
	
	app.openDialog("app/itgcms/test/Dialog", properties, function(dialog){
		dialog.htmlAttr("print","true");
		dialog.ready(function(dialogApp){
			// 필요한 경우, 다이얼로그의 앱이 초기화 된 후, 앱 속성을 전달하십시오.
			dialogApp.initValue = properties;
		});
	}).then(function(returnValue){
		
	});
}
