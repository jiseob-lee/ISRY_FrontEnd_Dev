/************************************************
 * @파일명 : iluMngAttendance.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 4. 07. 오후 2:50:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    // 출석부 피벗 그리드를 그립니다.
    var vcAimsSattend = app.lookup("aimnsattendance1");
    vcAimsSattend.viewStatisTotal = "132T";
    vcAimsSattend.setup();
    app.lookup("comGridTitle1").rowCount = vcAimsSattend.getRowCount();
    app.lookup("comGridTitle1").redraw();
    
}

/*
 * 사용자 정의 컨트롤에서 header-click 이벤트 발생 시 호출.
 * 헤더 아이템 클릭시 발생하는 이벤트(e.userData key : date, day)
 */
function onAimnsattendance1HeaderClick(e) {
    var aimnsattendance1 = e.control;
    
    /**@type String*/
    var vsDate = e.userData.date;
    
    var initValue = {
        date : vsDate,
        day : e.userData.day,
        etc : "교육과정, 훈련기관 등"
    }
    var vsTitle = vsDate.substr(0, 4) + "년 " + vsDate.substr(4, 2) + "월 " + vsDate.substr(6, 2) + "일 출석부 수정"
    // 출석부 수정 팝업 호출
    util.Dialog.open(app, "app/exam/demo/ijuMng/iluMngAttendanceCrud", vsTitle, 940, 760, function( /*cpr.events.CUIEvent*/ e) {
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
            //TODO 수정했을 경우 재조회 합니다.
        }
    }, initValue);    
}

/*
 * 사용자 정의 컨트롤에서 detail-click 이벤트 발생 시 호출.
 * 출석부 아이템 클릭시 발생하는 이벤트(e.userData key : date(날짜),day(요일),name(이름),value(출석코드),label(출석명),reasonCode(사유코드),reasonNm(사유명))
 */
function onAimnsattendance1DetailClick(e) {
    var aimnsattendance1 = e.control;
    
    var initValue = e.userData;
    
    // 사유 코드있을경우 증빙서류 팝업 호출
    if (!ValueUtil.isNull(initValue["reasonCode"])) {
        util.Dialog.open(app, "app/exam/demo/ijuMng/iluMngAttendancePop1", "사유에 대한 증빙서류", 700, 250, function( /*cpr.events.CUIEvent*/ e) {
            
            // returnValue 처리
            
        }, initValue);
    }
}