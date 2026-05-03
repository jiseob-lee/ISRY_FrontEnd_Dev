/************************************************
 * @파일명 : entrncReqstd.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 9. 14. 오전 9:10:55
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var voInitValue;
var isSave = false;

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();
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
         if(app.lookup("dsList").getRowCount() == 0){
            app.lookup("dsList").addRow();
            app.lookup("dmParam").setValue("STS", "0");
            
        }else if(app.lookup("dsList").getRowCount() == 1){
            app.lookup("dmParam").setValue("STS", "1");
            setDtlCrud("READ");
        }
        app.lookup("dsList").setValue(0, "TRPR_INFO_NO", app.lookup("dmParam").getValue("TRPR_INFO_NO"));
        app.lookup("dsList").setValue(0, "APLY_RCPT_SN", app.lookup("dmParam").getValue("APLY_RCPT_SN"));
        
        setEnabled();

        app.lookup("grpData").redraw();
        
        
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
    app.lookup("grpData").redraw();
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            doList(isSave);
        }
    });
}

function setDtlCrud(psType) {
    var grpData = app.lookup("grpData");
    
    util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlClose"]);
    util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel"]);
    util.Control.setReadOnly(app, true, "grpData");
    
    if (psType == "READ") {
        
        util.Control.setVisible(app, true, ["btnDtlRevise", "btnDtlClose"]);
        util.Control.setVisible(app, false, ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setReadOnly(app, true, "grpData");
    }
    
    if (psType == "UPDATE") {
        util.Control.setVisible(app, true, ["btnDtlSave", "btnDtlCancel"]);
        util.Control.setVisible(app, false, ["btnDtlRevise","btnDtlClose"]);
        util.Control.setReadOnly(app, false, "grpData");
    }
    
}

// SubOnLoad 시 체크박스 값에 맞는 enabled 처리
function setEnabled(){
    
    if (app.lookup("SMKNGrdb1").value == "1") {
        app.lookup("SMKNGipb1").enabled = true;
    }
    
    if (app.lookup("DRNKGrdb1").value == "1") {
        app.lookup("DRNKGipb1").enabled = true;
    }
    
    if (app.lookup("TROBLrdb1").value == "99") {
        app.lookup("TROBLipb1").enabled = true;
    }
    
    if (app.lookup("SLFIJRrdb1").value == "1") {
        app.lookup("SLFIJRnbe1").enabled = true;
        app.lookup("SLFIJRipb2").enabled = true;
    }
    
    if (app.lookup("SUCDErdb1").value == "1") {
        app.lookup("SUCDEnbe1").enabled = true;
        app.lookup("SUCDEipb2").enabled = true;
    }
    
    var lgsltnCbg = app.lookup("LGSLTNcbg1");
    if (!ValueUtil.isNull(lgsltnCbg.value))
        var valueList = lgsltnCbg.value.split(",");
    app.lookup("LGSLTNipb1").enabled = true;
    app.lookup("LGSLTNipb2").enabled = true;
    for (var idx = 0; idx < lgsltnCbg.getItemCount(); idx++) {
        lgsltnCbg.setItemEnable(lgsltnCbg.getItem(idx), true);
    }
    
    var dscsCbg = app.lookup("DSCSNcbg1");
    if (!ValueUtil.isNull(dscsCbg.value))
        var valueList = dscsCbg.value.split(",");
        app.lookup("DSCSNipb1").enabled = true;
        app.lookup("DSCSNipb2").enabled = true;
        app.lookup("DSCSNipb3").enabled = true;
    for (var idx = 0; idx < dscsCbg.getItemCount(); idx++) {
        dscsCbg.setItemEnable(dscsCbg.getItem(idx), true);
    }
    
    if (app.lookup("DRFSTFrdb1").value == "1") {
        app.lookup("DRFSTFipb1").enabled = true;
        app.lookup("DRFSTFipb2").enabled = true;
    }
    
    if (app.lookup("TRLrdb1").value == "02") {
        app.lookup("TRLipb1").enabled = true;
        app.lookup("TRLipb2").enabled = true;
    }
    
    var dissCbg = app.lookup("DISScbg1");
    if (!ValueUtil.isNull(dissCbg.value))
        var valueList = dissCbg.value.split(",");
    if (valueList != undefined) {
        if (valueList.includes("020199") == true) {
            app.lookup("DISSipb1").enabled = true;
        }
    }
    
    if (app.lookup("MAAPrdb1").value == "99") {
        app.lookup("MAAPipb1").enabled = true;
    }
    
    
    var prtcrCbg = app.lookup("PRTCRcbg1");
    if (valueList != undefined){
    var valueList = prtcrCbg.value.split(",");
        valueList.forEach(function(each) {
            if (each == "020201") {
                prtcrCbg.value = "020201";
                for (var idx = 1; idx < prtcrCbg.getItemCount(); idx++) {
                    prtcrCbg.setItemEnable(prtcrCbg.getItem(idx), false);
                }
            }
        });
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
    
    app.lookup("SMKNGrdb1").focus();
    voInitValue = app.getHostProperty("initValue");
    app.lookup("dmParam").build(voInitValue.initValue);
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
    
}

/*
 * 체크 박스 그룹에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 * 법률문제 "해당사항 없음" 체크시 이벤트
 */
function onLGSLTNcbg1ItemClick(e) {
    //법률문제처분여부
    var lgsltnCbg = app.lookup("LGSLTNcbg1");
    
    if (!ValueUtil.isNull(lgsltnCbg.value))
        var valueList = lgsltnCbg.value.split(",");
    app.lookup("LGSLTNipb1").enabled = true;
    app.lookup("LGSLTNipb2").enabled = true;
    for (var idx = 0; idx < lgsltnCbg.getItemCount(); idx++) {
        lgsltnCbg.setItemEnable(lgsltnCbg.getItem(idx), true);
    }
    
    if (valueList != undefined)
        valueList.forEach(function(each) {
            if (each == "010301") {
                app.lookup("LGSLTNipb1").enabled = false;
                app.lookup("LGSLTNipb1").putValue("");
                app.lookup("LGSLTNipb2").enabled = false;
                app.lookup("LGSLTNipb2").putValue("");
                lgsltnCbg.value = "010301";
                for (var idx = 1; idx < lgsltnCbg.getItemCount(); idx++) {
                    lgsltnCbg.setItemEnable(lgsltnCbg.getItem(idx), false);
                }
            }
        });
}

/*
 * 체크 박스 그룹에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 * 상담경험 "없음" 체크시 발생하는 이벤트
 */
function onDSCSNcbg1ItemClick(e) {
    //상담경험여부
    var dscsCbg = app.lookup("DSCSNcbg1");
    var dscsnIpb1 = app.lookup("DSCSNipb1");
    var dscsnIpb2 = app.lookup("DSCSNipb2");
    var dscsnIpb3 = app.lookup("DSCSNipb3");
    
    if (!ValueUtil.isNull(dscsCbg.value))
        var valueList = dscsCbg.value.split(",");
    dscsnIpb1.enabled = true;
    dscsnIpb2.enabled = true;
    dscsnIpb3.enabled = true;
    for (var idx = 0; idx < dscsCbg.getItemCount(); idx++) {
        dscsCbg.setItemEnable(dscsCbg.getItem(idx), true);
    }
    
    if (valueList != undefined)
        valueList.forEach(function(each) {
            if (each == "010401") {
                dscsnIpb1.enabled = false;
                dscsnIpb1.putValue("");
                dscsnIpb2.enabled = false;
                dscsnIpb2.putValue("");
                dscsnIpb3.enabled = false;
                dscsnIpb3.putValue("");
                dscsCbg.value = "010401";
                for (var idx = 1; idx < dscsCbg.getItemCount(); idx++) {
                    dscsCbg.setItemEnable(dscsCbg.getItem(idx), false);
                }
            }
        });
}

/*
 * 체크 박스 그룹에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 * 질병상태 "기타" 체크시 발생하는 이벤트
 */
function onDISScbg1ItemClick(e) {
    var dissCbg = app.lookup("DISScbg1");
    
    if (!ValueUtil.isNull(dissCbg.value))
        var valueList = dissCbg.value.split(",");
    
    if (valueList != undefined) {
        if (valueList.includes("020199") == true) {
            app.lookup("DISSipb1").enabled = true;
        } else {
            app.lookup("DISSipb1").enabled = false;
            app.lookup("DISSipb1").putValue("");
        }
    } else {
        app.lookup("DISSipb1").enabled = false;
        app.lookup("DISSipb1").putValue("");
    }
    
}

/*
 * 체크 박스 그룹에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 * 보호자 참석 여부 "참석못함" 체크시 발생하는 이벤트
 */
function onPRTCRcbg1ItemClick(e) {
    var prtcrCbg = app.lookup("PRTCRcbg1");
    
    if (!ValueUtil.isNull(prtcrCbg.value))
        var valueList = prtcrCbg.value.split(",");
    for (var idx = 0; idx < prtcrCbg.getItemCount(); idx++) {
        prtcrCbg.setItemEnable(prtcrCbg.getItem(idx), true);
    }
    
    if (valueList != undefined)
        valueList.forEach(function(each) {
            if (each == "020201") {
                prtcrCbg.value = "020201";
                for (var idx = 1; idx < prtcrCbg.getItemCount(); idx++) {
                    prtcrCbg.setItemEnable(prtcrCbg.getItem(idx), false);
                }
            }
        });
    
}

/*
 * "수정" 버튼(btnDtlRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlReviseClick(e){
    var btnDtlRevise = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e){
    var btnDtlSave = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    if(app.lookup("dsList").getRowState(0) == "1"){
        setDtlCrud("READ");
        
    } else {
       util.Msg.confirm(app, "CRM-M001", null, function(){
           doSave();        
       }, null, "저장확인");
    }
}

/*
 * "취소" 버튼(btnDtlCancel)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCancelClick(e){
    var btnDtlCancel = e.control;
    app.lookup("grpData").redraw();
    setDtlCrud();    
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e){
    var btnDtlClose = e.control;
    util.Msg.confirm(app, "닫으시겠습니까?", null, function() {
        app.close(isSave);
    }, null, "닫기 확인");
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onSMKNGrdb1ItemClick(e){
    //흡연여부
    if (app.lookup("SMKNGrdb1").value == "1") {
        app.lookup("SMKNGipb1").enabled = true;
    } else if(app.lookup("SMKNGrdb1").value == "0"){
        app.lookup("SMKNGipb1").enabled = false;
        app.lookup("SMKNGipb1").putValue("");
    }
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onDRNKGrdb1ItemClick(e){
    //음주여부
    if (app.lookup("DRNKGrdb1").value == "1") {
        app.lookup("DRNKGipb1").enabled = true;
    } else if(app.lookup("DRNKGrdb1").value == "0") {
        app.lookup("DRNKGipb1").enabled = false;
        app.lookup("DRNKGipb1").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTROBLrdb1ItemClick(e){
    //발달장애여부
    if (app.lookup("TROBLrdb1").value == "99") {
        app.lookup("TROBLipb1").enabled = true;
    } else if(app.lookup("TROBLrdb1").value == "05"){
        app.lookup("TROBLipb1").enabled = false;
        app.lookup("TROBLipb1").putValue("");
    } else if(app.lookup("TROBLrdb1").value != "05" || app.lookup("TROBLrdb1").value != "99"){
        app.lookup("TROBLipb1").enabled = false;
        app.lookup("TROBLipb1").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onSLFIJRrdb1ItemClick(e){
    //자해시도여부
    if (app.lookup("SLFIJRrdb1").value == "1") {
        app.lookup("SLFIJRnbe1").enabled = true;
        app.lookup("SLFIJRipb2").enabled = true;
    } else if(app.lookup("SLFIJRrdb1").value == "0"){
        app.lookup("SLFIJRnbe1").enabled = false;
        app.lookup("SLFIJRnbe1").putValue("");
        app.lookup("SLFIJRipb2").enabled = false;
        app.lookup("SLFIJRipb2").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onSUCDErdb1ItemClick(e){
    //자살시도여부
    if (app.lookup("SUCDErdb1").value == "1") {
        app.lookup("SUCDEnbe1").enabled = true;
        app.lookup("SUCDEipb2").enabled = true;
    } else if(app.lookup("SUCDErdb1").value == "0"){
        app.lookup("SUCDEnbe1").enabled = false;
        app.lookup("SUCDEnbe1").putValue("");
        app.lookup("SUCDEipb2").enabled = false;
        app.lookup("SUCDEipb2").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onDRFSTFrdb1ItemClick(e){
    //현재약물복용
    if (app.lookup("DRFSTFrdb1").value == "1") {
        app.lookup("DRFSTFipb1").enabled = true;
        app.lookup("DRFSTFipb2").enabled = true;
    } else if(app.lookup("DRFSTFrdb1").value == "0") {
        app.lookup("DRFSTFipb1").enabled = false;
        app.lookup("DRFSTFipb1").putValue("");
        app.lookup("DRFSTFipb2").enabled = false;
        app.lookup("DRFSTFipb2").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onMAAPrdb1ItemClick(e){
    //주호소
    if (app.lookup("MAAPrdb1").value == "99") {
        app.lookup("MAAPipb1").enabled = true;
    } else if(app.lookup("MAAPrdb1").value != "99"){
        app.lookup("MAAPipb1").enabled = false;
        app.lookup("MAAPipb1").putValue("");
    }
    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onTRLrdb1ItemClick(e){
    //심리평가
    if (app.lookup("TRLrdb1").value == "02") {
        app.lookup("TRLipb1").enabled = true;
        app.lookup("TRLipb2").enabled = true;
    } else if(app.lookup("TRLrdb1").value == "01"){
        app.lookup("TRLipb1").enabled = false;
        app.lookup("TRLipb1").putValue("");
        app.lookup("TRLipb2").enabled = false;
        app.lookup("TRLipb2").putValue("");
    }
    
}
