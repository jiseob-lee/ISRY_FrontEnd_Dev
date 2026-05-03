/************************************************
 * @파일명 : entscReqstd.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 9. 13. 오후 5:04:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var trprInfoNo = null; //대상자정보번호
var aplyRcptSn = null; //신청접수일련번호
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
    var dmPicPhoto = app.lookup("dmPicPhoto");
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        //대상자 사진 조회
        if (!ValueUtil.isNull(dmPicPhoto.getValue("ATFINO"))) {
            var vcFileUpload = app.lookup("cmnsinglefileupload");
            vcFileUpload.getFiles(function() {
                var vaFiles = vcFileUpload.getFileList();
                if (vaFiles.length == 0) return;
                var voFile = vaFiles[0];
                var filePath = voFile.getProperty("filePath");
                var vcChildImg = app.lookup("img1");
                vcChildImg.src = filePath;
            });
        }
        
        if (app.lookup("dsList").getRowCount() == 0) {
            app.lookup("dsList").addRow();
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
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave() {
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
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
        util.Control.setVisible(app, false, "btnDtlSave");
        util.Control.setReadOnly(app, true, "grpData");
    }
}

// subOnLoad 시 체크박스 값에 맞는 enabled 처리
function setEnabled() {
    
    if (app.lookup("SLFIJRrdb1").value == "1") {
        app.lookup("SLFIJRnbe1").enabled = true;
        app.lookup("SLFIJRipb2").enabled = true;
    }
    
    if (app.lookup("SUCDErdb1").value == "1") {
        app.lookup("SUCDEnbe1").enabled = true;
        app.lookup("SUCDEipb2").enabled = true;
    }
    
    if (app.lookup("DRFSTFrdb1").value == "1") {
        app.lookup("DRFSTFipb1").enabled = true;
        app.lookup("DRFSTFipb2").enabled = true;
    }
    
    if (app.lookup("DGNSSrdb1").value == "1") {
        app.lookup("DGNSSipb1").enabled = true;
    }
    
    var dissCbg = app.lookup("DISScbg1");
    if (!ValueUtil.isNull(dissCbg.value))
        var valueList = dissCbg.value.split(",");
    if (valueList != undefined) {
        if (valueList.includes("020199") == true) {
            app.lookup("DISSipb1").enabled = true;
        }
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
    app.lookup("DSCSNnbe1").enabled = true;
    app.lookup("DSCSNipb3").enabled = true;
    for (var idx = 0; idx < dscsCbg.getItemCount(); idx++) {
        dscsCbg.setItemEnable(dscsCbg.getItem(idx), true);
    }
    
    var trigraCbg = app.lookup("TRIGRAcbg1");
    if (!ValueUtil.isNull(trigraCbg.value))
        var valueList = trigraCbg.value.split(",");
    if (valueList != undefined) {
        if (valueList.includes("020599") == true) {
            app.lookup("TRIGRAipb1").enabled = true;
        }
    }
    
    var omenghvrCbg = app.lookup("OMENGHVRcbg1");
    if (!ValueUtil.isNull(omenghvrCbg.value))
        var valueList = omenghvrCbg.value.split(",");
    if (valueList != undefined) {
        if (valueList.includes("020699") == true) {
            app.lookup("OMENGHVRipb1").enabled = true;
        }
    }
    
    var probmCbg = app.lookup("PROBMcbg1");
    if (!ValueUtil.isNull(probmCbg.value))
        var valueList = probmCbg.value.split(",");
    if (valueList != undefined) {
        if (valueList.includes("020799") == true) {
            app.lookup("PROBMipb1").enabled = true;
        }
    }
    
    var cbg1 = app.lookup("cbg1");
    if (!ValueUtil.isNull(cbg1.value))
        var valueList = cbg1.value.split(",");
    app.lookup("ipb3").enabled = true;
    for (var idx = 0; idx < cbg1.getItemCount(); idx++) {
        cbg1.setItemEnable(cbg1.getItem(idx), true);
    }
}

/**
 * 목록화면에서 전달받은 정보구성
 ** @param {"CREATE" | "READ"} psType 게시글 상세 조회 타입
 * @param {any} poData 데이터
 */
function setDtlData(psType, poData) {
    
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmParam");
    
    isSave = false;
    
    voDsList.clear();
    voDmDtlParam.clear();
    voDmDtlParam.build(poData);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            if (psType == "READ") {
                
                doList();
            }
        }
    });
}
exports.setDtlData = setDtlData;
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    var dmParam = app.lookup("dmParam");
    
    var voInitValue = app.getHostProperty("initValue");
    
    trprInfoNo = voInitValue["trprInfoNo"];
    aplyRcptSn = voInitValue["aplyRcptSn"];
    
    dmParam.setValue("TRPR_INFO_NO", trprInfoNo);
    dmParam.setValue("APLY_RCPT_SN", aplyRcptSn);
    
    app.lookup("comFormTitle3").focus();
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}

/*
 * "저장" 버튼(btnDtlSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlSaveClick(e) {
    var btnDtlSave = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") { // 상세보기 권한 없음
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    doSave();
    setDtlCrud("READ");
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDtlCloseClick(e) {
    var btnDtlClose = e.control;
    app.close();
    
}