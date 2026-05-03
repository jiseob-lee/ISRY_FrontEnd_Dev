/************************************************
 * @파일명 : ntcnChrctrSndng.js
 * @프로그램명 :  
 * @작성자 : Lee.Sang.Hoon
 * @작성일자: 2022. 9. 15. 오후 3:37:06
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var sysDt = "";
var date = "";
var time = "";
var msg = "";
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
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
    
    
    var dsList = app.lookup("dsList");
    var grd1 = app.lookup("grd1");
    
    if(app.lookup("grd1").getCheckRowIndices().length == 0){
        util.Msg.alert(app, "문자 수신 대상자가 없습니다.", function(){});
    
    }else {
        for(var idx = 0; idx < dsList.getRowCount(); idx++){
        	if(grd1.isCheckedRow(idx) == true){
        	    dsList.setValue(idx, "DELETE", "insert");
        	}else {
        	    dsList.setValue(idx, "DELETE", "delete");
        	}
        }
    	// 저장 서브미션 호출
        util.Submit.send(app, "subSave", function(pbSuccess) {
            if (pbSuccess) {
                util.Msg.notify(app, "INF-M000", "발송되었습니다.");
                app.lookup("grpData").readOnly = true;
                app.lookup("btnSave").enabled = false;
            }
        });
    }
    
}

/**
 * 서버시간 가져 오기
 */
function doSysDt() {
    
    // 예약시간 중복 체크 서브미션 호출
    util.Submit.send(app, "subSysDt", function(pbSuccess) {
        if (pbSuccess) {
            sysDt = app.lookup("dmSysDt").getValue("SYS_DT");
            var arr = ValueUtil.split(sysDt, ' ');
            date = arr[0];
            time = arr[1];
        }
    });
}


/**
 * 전화번호 유무 확인
 */
function doCheckTelno() {
    
    var grd1 = app.lookup("grd1");
    var dsList = app.lookup("dsList");
    var cnt = 0;
    
    for(var idx = 0; idx < dsList.getRowCount(); idx++){
        if(!dsList.getValue(idx, "RCPTN_MBL_TELNO")){
            grd1.setCheckRowIndex(idx, true);
            
            if(grd1.isCheckedRow(idx)){
                dsList.setValue(idx, "DELETE", "delete");
                dsList.deleteRow(idx);
                cnt ++ ;
            }
        }
    }
    
    if(cnt > 0){
        util.Msg.alert(app, "INF-M000", "휴대폰번호가 없는 대상자를 제외하고 발송되었습니다.", function(){});
        doSave();
    }else {
        util.Msg.alert(app, "INF-M000", "발송되었습니다.", function(){});
        doSave();
    }
}

/**
 * 저장시 필수체크여부 알림
 */
function alertSave(){
	var rdb1 = app.lookup("rdb1");
    var dti1 = app.lookup("dti1");
    var dti2 = app.lookup("dti2");
    var txa1 = app.lookup("txa1");
    var dmCont = app.lookup("dmCont");
    
    if(!rdb1.value){
        util.Msg.alert(app, "WRN-M001", "예약문자 발송여부", function() { });
    }else if(rdb1.value == "Y"){
            
        doSysDt();
        
        //발송예약일 체크
        if (!util.validate(app, "dti1")) return false;
        
        //발송예약시간 체크
        if (!util.validate(app, "dti2")) return false;

        if(dti1.value || dti2.value){
            var serverTime = date+time;
            var inputTime = dmCont.getValue("RSVT_MMDD")+dmCont.getValue("RSVT_HHSS");
            
            if (Number(serverTime) + 5 > Number(inputTime)){
                util.Msg.alert(app, "현재 시간보다 최소 5분 이후로 예약 발송이 가능합니다.");
                return false;
            }
        }
        
    }else if(rdb1.value == "N"){
        if(!txa1.value){
            util.Msg.alert(app, "WRN-M001", "예약문자내용", function() { });
            return false;
        }
    }
    doCheckTelno();
}

function isChecked(){
	var grd1 = app.lookup("grd1");
    var dsList = app.lookup("dsList");
    
    if (grd1.getCheckRowIndices() != null) {
        
        for (var idx = 0; idx < dsList.getRowCount(); idx++) {
            if (grd1.isCheckedRow(idx)) {
                dsList.setValue(idx, "DELETE", "delete");
            }
        }
        
        grd1.deleteRow(grd1.getCheckRowIndices());
    }
}


//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    /** @type Array */
    var voInitValue = app.getHostProperty("initValue");
    
    var dsParam = app.lookup("dsParam");
    dsParam.build(voInitValue);
    
    var dsList = app.lookup("dsList");
    var grd1 = app.lookup("grd1");
    
    util.DataMap.setValue(app, "dmCont", "RSVT_SNDNG_YN", "N"); // 초기값적용
    
    util.Submit.send(app, "subOnload", function() {
        
        if(dsList.getRowCount() > 0) {
            
            for(var idx = 0; idx < dsList.getRowCount(); idx++){
            	if(!dsList.getValue(idx, "RCPTN_MBL_TELNO")){
            	    grd1.setCheckRowIndex(idx, true);
            	    
            	    if(grd1.isCheckedRow(idx)){
            	        dsList.setValue(idx, "DELETE", "delete");
            	    }
            	    msg = "NULLRCPTN"
            	}
            }
            if(msg == "NULLRCPTN") {
                util.Msg.confirm(app, "CRM-M016", "휴대폰번호가 없는 대상자", function(){
                    grd1.deleteRow(grd1.getCheckRowIndices());
                });    
            }
        }
    app.lookup("rdb1").focus();
    });
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    app.close();
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb1ItemClick(e) {
    var rdb1 = app.lookup("rdb1");
    var grp8 = app.lookup("grp8");
    var dti1 = app.lookup("dti1");
    var dti2 = app.lookup("dti2");
    
    if (rdb1.value == "N") {
        grp8.enabled = false
        dti1.value = "";
        dti2.value = "";
    } else if (rdb1.value == "Y") {
        grp8.enabled = true
    }
    
}

/*
 * 사용자 정의 컨트롤에서 delete 이벤트 발생 시 호출.
 * 삭제 클릭 이벤트
 */
function onComBtnGrid1Delete(e) {
    var comBtnGrid1 = e.control;
    
    isChecked();
}

/*
 * "발송" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    var grd1 = app.lookup("grd1");
    var dsList = app.lookup("dsList");
    var dmCont = app.lookup("dmCont");
    
    for(var idx = 0; idx < dsList.getRowCount(); idx++){
    	dsList.setValue(idx, "RSVT_SNDNG_YN", dmCont.getValue("RSVT_SNDNG_YN"));
    	dsList.setValue(idx, "RSVT_MMDD", dmCont.getValue("RSVT_MMDD"))
    	dsList.setValue(idx, "RSVT_HHSS", dmCont.getValue("RSVT_HHSS"));
    	dsList.setValue(idx, "RSVT_CHRCTR_CN", dmCont.getValue("RSVT_CHRCTR_CN"));
    }
    
    alertSave();  

}

/*
 * 사용자 정의 컨트롤에서 restore 이벤트 발생 시 호출.
 * 취소 클릭 이벤트
 */
function onComBtnGrid1Restore2(e) {
    var grd1 = app.lookup("grd1")
    grd1.revertData();
    grd1.clearAllCheck();
}

