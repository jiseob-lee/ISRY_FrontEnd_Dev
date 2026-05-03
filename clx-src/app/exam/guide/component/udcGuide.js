/************************************************
 * @파일명 : udcGuide.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2021. 11. 29. 오전 9:53:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    app.getContainer().userData("fixLayout", "Y");
    
}

/*
 * "alert" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(/* cpr.events.CMouseEvent */ e){
      
   util.Msg.alert(app, "테스트 Alert", null, function(){
       alert("확인");
   });
  
}


/*
 * "confirm" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(/* cpr.events.CMouseEvent */ e){
   
    
    util.Msg.confirm(app, "테스트 Confirm", null, function(){
        alert("확인");
    }, function(){
        alert("취소");
    });
  
}


/*
 * "alert(메시지ID)" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(/* cpr.events.CMouseEvent */ e){
    
    util.Msg.alert(app, "INF-M007", null, function(){
       alert("확인");
    }, "타이틀 변경");
}


/*
 * "alert(메시지ID, 파라미터)" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(/* cpr.events.CMouseEvent */ e){
    
    util.Msg.confirm(app, "CRM-M016", "1행 데이터", function(){
       alert("확인");
    }, function(){
       alert("취소");
    }, "타이틀 변경");
    
}



/*
 * "Button" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn5 = e.control;
        
    // 조회조건 유효성 체크
    if(!util.validate(app, "grp2")) return false;
       
}


/*
 * "테스트" 버튼(btnGetEditValue)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnGetEditValueClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnGetEditValue = e.control;
    
    var editVal = app.lookup("cmnHtmlEditor").getValue();
    console.log(editVal);
    alert(editVal);
}


/*
 * "테스트" 버튼(btnSetEditValue)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSetEditValueClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSetEditValue = e.control;
    var vsEditorValue = "<p><span style='font-size: 18pt; color: rgb(0, 0, 0);'>안녕하세요!"
     + "</span></p><p><span style='font-size: 24pt; color: rgb(0, 117, 200); "
     + "background-color: rgb(255, 255, 255);'><b>eXBuilder6&nbsp;</b></span><span style='font-size: 24pt;'>"
     + "<span style='color: rgb(0, 117, 200);'><span style='color: rgb(255, 0, 0);'>HTML 에디터</span>"
     + "<span style='color: rgb(0, 0, 0);'>샘플</span></span><span style='color: rgb(0, 0, 0);'>입니다."
     + "</span></span></p><p><br></p><div id='gtx-trans' style='position: absolute; left: -260px; top: -7px;'>"
     + "<div class='gtx-trans-icon'></div></div>";
     
     app.lookup("cmnHtmlEditor").setValue(vsEditorValue);
}


/*
 * "새창으로 열기" 버튼(btn6)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn6Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn6 = e.control;
    
    util.Dialog.windowOpen(app, "app/exam/guide/component//udcGuide", null, null, null, null, null, null, false);
}


/*
 * "required 테스트 버튼" 버튼(btn7)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn7Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn7 = e.control;
    
    // 유효성 체크
    if(!util.validate(app, "cmntimecombo5")) return false;
}


/*
 * "required 테스트 버튼" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn8 = e.control;
    
    // 유효성 체크
    if(!util.validate(app, "cmntimeinput2")) return false;
}


/*
 * "테스트" 버튼(btnGetEditValue2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnGetEditValue2Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnGetEditValue2 = e.control;
    
    var step = app.lookup("cmnStepProgress").step;
    var stepInfo = app.lookup("cmnStepProgress2").getStepInfo(step);
    util.Msg.alert(app, stepInfo["stepValue"]);
   
}


/*
 * 사용자 정의 컨트롤에서 stepItem-click 이벤트 발생 시 호출.
 * 스텝 아이템 클릭 이벤트
 */
function onCmnStepProgressStepItemClick(/* cpr.events.CAppEvent */ e){
    /** 
     * @type udc.cmn.cmnStepProgress
     */
    var cmnStepProgress = e.control;
    
    var vnStepIdx = e.userData["stepIndex"];
    cmnStepProgress.step = vnStepIdx;
}


/*
 * 사용자 정의 컨트롤에서 stepItem-click 이벤트 발생 시 호출.
 * 스텝 아이템 클릭 이벤트
 */
function onCmnStepProgress2StepItemClick(/* cpr.events.CAppEvent */ e){
    /** 
     * @type udc.cmn.cmnStepProgress
     */
    var cmnStepProgress2 = e.control;
    
    var vnStepIdx = e.userData["stepIndex"];
    cmnStepProgress2.step = vnStepIdx;
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput1Search(e){
    var comsearchinput1 = e.control;
    
    alert("click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput2Search(e){
    var comsearchinput2 = e.control;
    alert("click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput3Search(e){
    var comsearchinput3 = e.control;
    alert("click");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComsearchinput4Search(e){
    var comsearchinput4 = e.control;
    alert("click");
}

/*
 * "required 테스트 버튼" 버튼(btn9)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn9Click(e){
    var btn9 = e.control;
    
    if(!util.validate(app, "comsearchinput1")) return false;
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    app.lookup("cmndatecombo7").dateType = e.newSelection.value;
}

/*
 * "테스트" 버튼(btnGetEditValue3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnGetEditValue3Click(e){
    var btnGetEditValue3 = e.control;
    app.lookup("cmndatecombo7").resetDate();
}
