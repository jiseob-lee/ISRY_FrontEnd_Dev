/************************************************
 * templ.js
 * Created at 2021. 11. 17 오후 1:41:09.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

function getMenuPath(param){	
	return;
}
exports.getMenuPath = getMenuPath;

/*
 * "새창으로 열기" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click2(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    
    util.Dialog.windowOpen(app, "app/exam/guide/template/ui/templatesGuide", null, null, null, null, null, false);
}


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    app.getContainer().userData("fixLayout", "Y");
}



