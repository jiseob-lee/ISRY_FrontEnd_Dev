/************************************************
 * @파일명 : intrvwGrdng.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 9. 14. 오후 2:56:42
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var isSave = "";

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo= userInfoMap.getDatas();
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        
        if (app.lookup("dsList").getRowCount() == 0) {
            app.lookup("dsList").addRow();
        }
        
        //신청접수심사채점표 row가 0일 때
        if(app.lookup("dsGrdng").getRowCount() == 0){
            app.lookup("dsGrdng").addRow();
            app.lookup("dmParam").setValue("STS", "0");
            
        } else if (app.lookup("dsGrdng").getRowCount() == 1){
             app.lookup("dmParam").setValue("STS", "1");
        }
        
        app.lookup("grpData").redraw();
        
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
                
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            isSave = "save";
            doList("save");
        }
    });
}

function setDtlCrud(psType) {
    var grpData = app.lookup("grpData");
    
    if (psType == "READ") {
        util.Control.setVisible(app, true, "btnDtlRevise");
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setReadOnly(app, true, "grpData");
    }
    if (psType == "UPDATE") {
        util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel", "btnDtlClose"]);
        util.Control.setVisible(app, false, "btnDtlRevise");
        util.Control.setReadOnly(app, false, "grpData");
    }
    
}
//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    isSave = "";
    
    var voinitValue = app.getHostProperty("initValue");
    
    app.lookup("dmParam").setValue("TRPR_INFO_NO", voinitValue["TRPR_INFO_NO"]);     
    app.lookup("dmParam").setValue("APLY_RCPT_SN", voinitValue["APLY_RCPT_SN"]);            
    
    app.lookup("cmnAutoHeightTextarea1").focus();

    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            doList();
        }	
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") { // 상세보기 권한 없음
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    if (! util.validate(app, "rdb18"))  return false; 
    
    app.lookup("grp5").redraw();
    
    app.lookup("dsList").setValue(0, "YNGBGS_SCORE", app.lookup("score1").value);
    app.lookup("dsList").setValue(0, "PRTCR_SCORE", app.lookup("score2").value);
    app.lookup("dsList").setValue(0, "INTRVW_SRNG_GENRVW_CN", app.lookup("cmnAutoHeightTextarea12").value);
    
    setDtlCrud("READ");
    
//    if(app.lookup("dsList").getValue(0, "APLY_NOW") == "06"){
//        util.Msg.alert(app, "최종심사가 완료된 대상자이므로 면접 심사 채점표 수정이 불가능 합니다.");
//        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlRevise"]);
//        
//        doList();                
//    }else {
        if (! util.validate(app, "rdb18"))  return false; 
        if (! util.validate(app, "ipb1"))  return false; 
        doSave();
//    }
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb2 = e.control;
    app.lookup("grp1").redraw();
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e){
    var btnDtlRevise = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") { // 상세보기 권한 없음
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick2(e){
    var btnDtlCancel = e.control;
    
    app.lookup("grpData").redraw();
    setDtlCrud("READ");
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e){
    var btnDtlClose = e.control;
//    util.Msg.confirm(app, "CRM-M001", null, function() {
//        doSave();
//        app.close();
//    }, function(){
//    	app.close();
//    }, "닫기 확인");

    app.close(isSave);
    
}


