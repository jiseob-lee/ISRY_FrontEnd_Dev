/************************************************
 * @파일명 : test2.js
 * @프로그램명 :  
 * @작성자 : jiseo
 * @작성일자: 2025. 2. 8. 오후 6:43:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e){
	app.lookup("grd1").setRowHeight(0, [50, 50, 50, 50]);
	//app.lookup("grd1").setRowHeight(1, [50]);
	//app.lookup("grd1").setRowHeight(2, [50]);
	//app.lookup("grd1").setRowHeight(3, [50]);
	
	app.lookup("grd1").setRowHeight(0, [50, 50, 0, 50]);
	app.lookup("grd1").columnVisible(3, false);
	//app.lookup("폼레이아웃 그룹 아이디").getLayout().setRowVisible(0, false);
	
	app.lookup("grd2").setRowHeight(0, [200]);
	
	
    //util.Submit.send(app, "sub1", function(pbSuccess) {
        //if (pbSuccess) {

        //}
    //});

	app.lookup("nbe7").value = Number(app.lookup("nbe5").value) + Number(app.lookup("nbe6").value);    
}

/*
 * "숨기기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
	var btn2 = e.control;
	var grp3 = app.lookup("grp3");
	grp3.getLayout().setRowVisible(1, false);
	//grp3.getLayout().setRows(["15px", "0px", "15px", "15px"]);
	//grp3.setLayout(layout);
}

/*
 * "보이기" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
	var btn1 = e.control;
	var grp3 = app.lookup("grp3");
	grp3.getLayout().setRowVisible(1, true);
	//grp3.getLayout().setRows(["15px", "15px", "15px", "15px"]);
}

/*
 * 넘버 에디터에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onNbe5Keyup(e){
	var nbe5 = e.control;
	console.log("displayText", nbe5.displayText);
	console.log("numberValue", nbe5.numberValue);
	console.log("value", nbe5.value);
	nbe5.value = nbe5.displayText;
	app.lookup("grp3").redraw();
}

/*
 * "존재 여부" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e){
	var btn3 = e.control;
	var grp31 = app.lookup("grp31");
	console.log("grp31", grp31);
	if (grp31 == null) {
		console.log("grp31 이 없습니다.");
	} else {
		console.log("grp31 이 있습니다.");
	}
	
	var grp3 = app.lookup("grp3");
	console.log("grp3", grp3);
	if (grp3 == null) {
		console.log("grp3 이 없습니다.");
	} else {
		console.log("grp3 이 있습니다.");
	}
}

/*
 * 넘버 에디터에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onNbe6Keyup(e){
	var nbe6 = e.control;
	//var nbe5 = app.lookup("");
	nbe6.value = nbe6.displayText;
	test("nbe6");
}

function test(c) {
    var preEtcAmount2 = Number(app.lookup("nbe5").value) - Number(app.lookup(c).value);
	console.log("preEtcAmount2", preEtcAmount2);
	app.lookup("nbe7").value = preEtcAmount2;
	
	if (Number(app.lookup("nbe7").value) < 0) {
		app.lookup("nbe7").style.css("color", "red");
	} else {
		app.lookup("nbe7").style.css("color", "black");
	}
	
	
	//app.lookup("nbe7").redraw();
}
