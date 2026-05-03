/************************************************
 * @파일명 : CommonInputCausePopup.js
 * @프로그램명 : 공통 사유입력 팝업
 * @작성자 : Myeong.Jae.Cheol
 * @작성일자: 2023. 2. 23. 오전 11:26:46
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

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
//    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
//    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
//    
//    // 그리드 내 컬럼 유효성 체크
//    if (!util.validate(app, "grdId")) return false;
//    
//    // 저장 서브미션 호출
//    util.Submit.send(app, "subSave", function(pbSuccess){
//        if(pbSuccess){
//            doList("save");
//        }
//    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        var param = voInitValue.param;
        
        // 사유 제목 설정
        if (!ValueUtil.isNull(param.causeTitle)) {
            app.setAppProperty("causeTitle", param.causeTitle);    
        }
        
        // 사유 설명 설정
        if (!ValueUtil.isNull(param.causeDesc)) {
            app.setAppProperty("causeDesc", param.causeDesc);
        } else {
            app.setAppProperty("causeDesc", param.causeTitle + "를 정확히 입력해야 합니다!");
        }
        
        // 사유 입력 최대 길이 설정
        if (!ValueUtil.isNull(param.causeMaxLen)) {
            app.setAppProperty("causeMaxLen", param.causeMaxLen);
        }
        
        app.lookup("cmnAutoHeightTextarea1").maxLength = app.getAppProperty("causeMaxLen");
        console.log(app.lookup("cmnAutoHeightTextarea1").maxLength);
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        util.Control.redraw(app, "grpData");
    }
}

/*
 * "확인" 버튼(btnConfirm)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnConfirmClick(e){
    var btnConfirm = e.control;
    
    // 리턴값 설정 및 부모창 전달
    var dmReturn = app.lookup("dmReturn");
    
    // 입력값 Validation Check
    var vsCsTxt = dmReturn.getValue("CS_TXT");
    if (ValueUtil.isNull(vsCsTxt)) {
        var message = app.getAppProperty("causeTitle") + "를(을) 입력해주세요.";
        util.Msg.alert(app, message, null, function() {
            app.lookup("cmnAutoHeightTextarea1").focus();
        }, "알림");
        return;
    }
    
    app.getHost().returnValue = dmReturn;
    app.close();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}
