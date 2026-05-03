/************************************************
 * edu01.js
 * Created at 2021. 10. 18. 오전 11:32:43.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();

/*
 * "Button" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
	/** 
	 * @type cpr.controls.Button
	 */
	var button = e.control;
	util.Submit.send(app, "sms1", function(){});
	//app.lookup("sms1").send();
	//app.lookup("ds2").copyToDataSet("ds1");
	//app.lookup("grd1").redraw();
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	var ds2 = app.lookup("ds2");
	var ds1 = app.lookup("ds1");
	ds2.copyToDataSet(ds1);
	
	var submission = app.lookup("sms1");
	submission.addEventListener("error-status", function(e){
		console.log("responseText", e.control.xhr.responseText); // response값 정상적으로 출력
		console.log("responseXML", e.control.xhr.responseXML); // response값 정상적으로 출력
	});
	submission.addEventListener("submit-error", function(e){
		console.log("responseText", e.control.xhr.responseText); // response값 정상적으로 출력
		console.log("responseXML", e.control.xhr.responseXML); // response값 정상적으로 출력
	});
	
	var tree1 = app.lookup("tre1");
	
	/* 데이터 셋 바인딩 설정 */
	var dataset = app.lookup("ds3");
	dataset.parseData({
		columns: [
			{name: "label"},
			{name: "value"},
			{name: "icon"},
			{name: "parent"}
		],
		rows: [
			{label: "label1", value: "value1", icon: "", parent: "root"},
			{label: "label2", value: "value2", icon: "", parent: "root"},
			{label: "label3", value: "value3", icon: "", parent: "value1"},
			{label: "label4", value: "value4", icon: "", parent: "value1"}
		]
	});
	
	tree1.setItemSet(dataset, {label: "label", value: "value", icon: "icon", parentValue: "parent"});
	tree1.redraw(); //트리 갱신
	
	console.log(tree1.getItems());

}


/*
 * 서브미션에서 submit-error 이벤트 발생 시 호출.
 * 통신 중 문제가 생기면 발생합니다.
 */
//function onSms1SubmitError(/* cpr.events.CSubmissionEvent */ e){
//	/** 
//	 * @type cpr.protocols.Submission
//	 */
//	var sms1 = e.control;
//	
//	alert("1");
//	
//	// 서버로부터 전달된 메시지가 있을 경우 메시지를 출력
//    var message = sms1.getMetadata("msg");
//    
//    if (message) {
//		//comUtil.alert(message);
//		alert(message);
//	}
//	
//	var keys = sms1.getMetadataKeys();
//	console.log("keys", keys);
//	
//}


/*
 * 서브미션에서 error-status 이벤트 발생 시 호출.
 * 서버로 부터 에러로 분류되는 HTTP상태 코드를 전송받았을 때 발생합니다.
 */
//function onSms1ErrorStatus(/* cpr.events.CSubmissionEvent */ e){
//	/** 
//	 * @type cpr.protocols.Submission
//	 */
//	var sms1 = e.control;
//	alert("2");
//	console.log("sms1", sms1);
//	
//	var message = sms1.getMetadata("msg");
//	console.log("message", message);
//	
//	var keys = sms1.getMetadataKeys();
//	console.log("keys", keys);
//}


/*
 * 서브미션에서 submit-error 이벤트 발생 시 호출.
 * 통신 중 문제가 생기면 발생합니다.
 */
function onSms1SubmitError(/* cpr.events.CSubmissionEvent */ e){
	/** 
	 * @type cpr.protocols.Submission
	 */
	var sms1 = e.control;
	
}


/*
 * 트리에서 selection-change 이벤트 발생 시 호출.
 * 선택된 Item 값이 저장된 후에 발생하는 이벤트.
 */
function onTre1SelectionChange(/* cpr.events.CSelectionEvent */ e){
	/** 
	 * @type cpr.controls.Tree
	 */
	var tre1 = e.control;
	
}


/*
 * HTML 스니펫에서 load 이벤트 발생 시 호출.
 * src에서 HTML 콘텐츠를 정상적으로 가져오면 발생하는 이벤트.
 */
function onHspt1Load(/* cpr.events.CUIEvent */ e){
	/** 
	 * @type cpr.controls.HTMLSnippet
	 */
	var hspt1 = e.control;
	//alert(hspt1.value);
	alert("1");
	var createA = document.createElement('a');
	var createAText = document.createTextNode("theCounter");
	createA.setAttribute('href', "http://google.com");
	createA.appendChild(createAText);

	e.content.appendChild(createA);
}


/*
 * HTML 스니펫에서 load 이벤트 발생 시 호출.
 * src에서 HTML 콘텐츠를 정상적으로 가져오면 발생하는 이벤트.
 */
function onHspt1Load2(/* cpr.events.CUIEvent */ e){
	/** 
	 * @type cpr.controls.HTMLSnippet
	 */
	var hspt1 = e.control;
	alert("1");
}


/*
 * HTML 스니펫에서 load 이벤트 발생 시 호출.
 * src에서 HTML 콘텐츠를 정상적으로 가져오면 발생하는 이벤트.
 */
function onHspt1Load3(/* cpr.events.CUIEvent */ e){
	/** 
	 * @type cpr.controls.HTMLSnippet
	 */
	var hspt1 = e.control;
	alert("2");
}
