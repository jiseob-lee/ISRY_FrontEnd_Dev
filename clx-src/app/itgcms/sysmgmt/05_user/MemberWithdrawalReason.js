/************************************************
 * @파일명 : MemberWithdrawalReason.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 6. 14. 오후 1:26:49
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var popupMsg = "";
var userType = ""; 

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
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 기존 화면에서 전달된 파라미터를 받는다.
    var voInitValue = app.getHostProperty("initValue");
//    console.log("voInitValue ::: ", voInitValue);
        
    if (voInitValue) {
                
        // 전달받은 코드의 DataSet 값을 설정
        app.lookup("dsRtrmCsSeCd").build(voInitValue.dsRtrmCsSeCd);
        
        // 초기 값 설정
        app.lookup("dti1").value = moment().subtract(0, "months").format("YYYYMMDD");
        app.lookup("dti1").userAttr({"required" : "Y"});
        app.lookup("cmb1").userAttr({"required" : "Y"});        
        app.lookup("txa1").enabled = false;        
        app.lookup("cmb1").selectItem(0);
        
        // 기존 퇴직사유가 존재할 경우 selected 처리
        if(Object.keys(voInitValue).indexOf("dmRmtm") != -1){
            var dmRmtm = voInitValue.dmRmtm;
            // 퇴직일자
            if(!ValueUtil.isNull(dmRmtm.RTRM_YMD)){
                app.lookup("dti1").value = dmRmtm.RTRM_YMD
            }
            // 퇴직구분
            if(!ValueUtil.isNull(dmRmtm.RTRM_CS_SE_CD)){
                app.lookup("cmb1").value = dmRmtm.RTRM_CS_SE_CD
            }
            // 퇴직사유
            if(!ValueUtil.isNull(dmRmtm.RTRM_CS_ETC_CN)){
                app.lookup("txa1").value = dmRmtm.RTRM_CS_ETC_CN
            }
        }        
        
        // 전달받은 타입에 따라 퇴직사유 등의 화면제어    
        userType = voInitValue.USER_TYPE;
        userTypeVisible();
        
//        console.log("voInitValue.USER_ID_USE_SE_CD ::: ", voInitValue.USER_ID_USE_SE_CD);
        var popupHeaderTitle = "개인정보삭제";        
        popupMsg = "개인정보를 삭제하시면 청소년안전망시스템을 더 이상 사용할 수 없습니다.\n\r삭제하시겠습니까?";
        
        // 회원 탈퇴일 경우
        if(voInitValue.USER_ID_USE_SE_CD == "6"){
            
            popupHeaderTitle = "회원탈퇴";
            popupMsg = "회원탈퇴하시면 청소년안전망시스템을 더 이상 사용할 수 없습니다.\n\r탈퇴하시겠습니까?";
            app.lookup("comFormTitle1").title = popupHeaderTitle;
            app.lookup("opt1").value = popupMsg;
            app.lookup("btnDelete").value = "회원탈퇴";
                        
        }
        
    }
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
	var btnClose = e.control;
	
	app.close();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    if(rdb1.value == "Y"){
        app.lookup("opt3").style.addClass("require");
        app.lookup("opt4").style.addClass("require");
        app.lookup("dti1").enabled = true;
        app.lookup("dti1").userAttr({"required" : "Y"});
        app.lookup("cmb1").enabled = true;
        app.lookup("cmb1").userAttr({"required" : "Y"});
        app.lookup("dti1").value = moment().subtract(0, "months").format("YYYYMMDD");
    }else{
        app.lookup("opt3").style.removeClass("require");
        app.lookup("opt3").style.addClass("label");
        app.lookup("opt4").style.removeClass("require");
        app.lookup("opt4").style.addClass("label");
        app.lookup("dti1").enabled = false;
        app.lookup("dti1").userAttr({"required" : "N"});
        app.lookup("cmb1").enabled = false;
        app.lookup("cmb1").userAttr({"required" : "N"});
        app.lookup("txa1").enabled = false;
        // 기본 값 초기화
        app.lookup("cmb1").selectItem(0);
        app.lookup("dti1").clear();
    }
    
    // 전달받은 타입에 따라 퇴직사유 등의 화면제어
    userTypeVisible();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    var cmb1 = e.control;
//    console.log("cmb1 ::: ", cmb1.value);
    if(cmb1.value == "99"){
        app.lookup("txa1").enabled = true;
        app.lookup("txa1").userAttr({"required" : "Y"});
        app.lookup("opt5").style.removeClass("label");
        app.lookup("opt5").style.addClass("label require")        
    }else{
        app.lookup("txa1").enabled = false;
        app.lookup("txa1").userAttr({"required" : "N"});
        app.lookup("txa1").value = "";
        app.lookup("opt5").style.removeClass("label require");
        app.lookup("opt5").style.addClass("label")
    }
}


/*
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
        
    // TEXTAREA의 VARCHAR2 SIZE 초과 확인
    var textValue = app.lookup("txa1").value
//    console.log("getLength ::: ", ValueUtil.getLength(textValue, "utf8"));
    if(ValueUtil.getLength(textValue, "utf8") > 2000){
        var alertMsg = "최대 입력 바이트 값 초과 (" + ValueUtil.getLength(textValue, "utf8") + " / 2000)"; 
        util.Msg.alert(app, alertMsg);
        return;
    }
    
    var result = {       
       "RTRM_YMD" : app.lookup("dti1").value,
       "RTRM_CS_SE_CD" : app.lookup("cmb1").value,
       "RTRM_CS_ETC_CN" : textValue
    }    
//    console.log("result ::: ", result);    
    // 필수 값 validation 처리
    if (!util.validate(app, "grp2")) return false;
        util.Msg.confirm(app, popupMsg, null, function(){
            /*확인버튼 콜백*/
            // 저장된 내용을 요청한 페이지로 다시 반환한다
            app.close(result)            
        }, function(){
             /*취소버튼 콜백*/            
        }, "경고", null, true); 
}

/*
 * 전달받은 사용자가 센터인지 아닌지에 따라 화면 제어
 */
function userTypeVisible(){
    
    // 센터가 아닌 경우 퇴직일자를 제외한 나머지는 숨김처리
    if(userType != "CENTER"){
        app.lookup("opt4").style.removeClass("require");
        app.lookup("opt4").style.addClass("label");
        app.lookup("cmb1").enabled = false;
        app.lookup("cmb1").userAttr({"required" : "N"});
        app.lookup("cmb1").selectItem(0);
        app.lookup("txa1").enabled = false;
        app.lookup("grp2").getLayout().setRowVisible(1, false);
        app.lookup("grp2").getLayout().setRowVisible(2, false);
    }else{
        app.lookup("grp2").getLayout().setRowVisible(1, true);
        app.lookup("grp2").getLayout().setRowVisible(2, true);
    }
    
}