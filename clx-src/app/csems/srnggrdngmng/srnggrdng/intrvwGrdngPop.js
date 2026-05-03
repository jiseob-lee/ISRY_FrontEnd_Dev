/************************************************
 * @파일명 : intrvwGrdng.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 9. 15. 오후 1:45:03
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var trprInfoNo = "";
var aplyRcptSn = '';
var isSave = '';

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
            app.lookup("dsQustnb").addRow();
            app.lookup("dsQustnb2").addRow();
            app.lookup("dsQustnb3").addRow();

        if (app.lookup("dsSrngCn").getRowCount() == 0) {
            app.lookup("dsSrngCn").addRow();
        }
        
        if(app.lookup("dsGrdng").getRowDataRanged() == 0){
            app.lookup("dsGrdng").addRow();
            app.lookup("dmParam").setValue("STS", "0");
        } else if (app.lookup("dsGrdng").getRowCount() == 1) {
            app.lookup("dmParam").setValue("STS", "1");
        }
        
        if (app.lookup("rdb3").value == "99") {
            app.lookup("ipb4").enabled = true;
        }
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
            isSave = "save";
        }
    });
}

function setDtlCrud(psType) {
    var grpData = app.lookup("grpData");
    
    if (psType == "READ") {
        
        util.Control.setVisible(app, true, ["btnUpdate", "btnClose"]);
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setReadOnly(app, true, "grpData");
    }
    
    if (psType == "UPDATE") {
        util.Control.setVisible(app, true, ["btnSave", "btnRestore", "btnClose"]);
        util.Control.setVisible(app, false, "btnUpdate");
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var dmParam = app.lookup("dmParam");
    
    var voInitValue = app.getHostProperty("initValue");
    
    trprInfoNo = voInitValue["TRPR_INFO_NO"];
    aplyRcptSn = voInitValue["APLY_RCPT_SN"];
    
    dmParam.setValue("TRPR_INFO_NO", trprInfoNo);
    dmParam.setValue("APLY_RCPT_SN", aplyRcptSn);
    
    app.lookup("rdb1").focus();
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            doList();
            
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    if (userInfo["REG_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "등록 권한이 없습니다.");
        return;
    }
    
    if (! util.validate(app, "rdb18"))  return false; 
    if (! util.validate(app, "ipb1"))  return false; 
    doSave();
    setDtlCrud("READ");
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e) {
    var btnUpdate = e.control;
    
    if (userInfo["MDFCN_BUTTON_USE_YN"] != "Y") {
        util.Msg.alert(app, "수정 권한이 없습니다.");
        return;
    }
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e) {
    var btnRestore = e.control;
    setDtlCrud("READ");
    app.lookup("grpData").redraw();
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e) {
    var btnClose = e.control;
    util.Msg.confirm(app, "CRM-M001", null, function() {
        doSave();
        app.close(isSave);
    }, function() {
        app.close(isSave);
    }, "닫기 확인");

    
}

/*
 * 라디오 버튼에서 item-click 이벤트 발생 시 호출.
 * 아이템 클릭시 발생하는 이벤트.
 */
function onRdb3ItemClick(e) {
    if (app.lookup("rdb3").value == "99") {
        app.lookup("ipb4").enabled = true;
    } else {
        app.lookup("ipb4").enabled = false;
        app.lookup("ipb4").putValue("");
    }
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e) {
    var sipb1 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            var dsList = app.lookup("dsSrngCn");
            
            for (var i = 0; i < dsList.getRowCount(); i++) {
                var picNo = dsList.getValue(i, "PIC_NO");
                
                //                if (picNo == voReturnVal["MEMBER_NO"]) {
                //                    util.Msg.alert(app, "해당 담당자가 존재합니다.\n다시 선택해주십시요.");
                //                    return;
                //                }                      
            }
            //리턴값 설정
            app.lookup("dsSrngCn").setValue(0, "INTRVW_PIC_NO", voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dsSrngCn").setValue(0, "FLNM_ENCPT", voReturnVal.getValue("FLNM")); // 담당자명
            
            util.Control.redraw(app, "grpData");
        }
    });
}