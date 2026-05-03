/************************************************
 * dialog-pop.js
 * Created at 2019. 3. 28. 오후 3:23:54.
 *
 * @author tomato
 ************************************************/

/*
 * "print" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var button = e.control;
	print();
}

function print(){
	// 1.앱 또는 다이얼로그의 htmlAttr에 값을 설정하여 실제 DOM을 얻습니다.
	var dialog = document.querySelector("[data-usr-print=true]");
	// 2.다이얼로그의 body에 해당되는 DOM을 얻습니다.
	//var dialogEle =dialog.querySelector(".cl-dialog-body .cl-layout-content");
	var dialogEle =dialog.querySelector(".print1");
	// 3.DOM의 text를 얻습니다.
	var content = dialogEle.outerHTML;
	// 오픈되는 윈도우에 프린트하려는 데이터를 공유합니다.
    	sessionStorage.setItem("print-content", content);
	var width = app.getHost().initValue.width;
	var height = app.getHost().initValue.height;
	//print하는 페이지를 엽니다.
	var popWindow = window.open('./app/itgcms/test/DialogPrint.clx.html',"print",'left=100,top=100,height='+height+',width='+width);

    return true;
}