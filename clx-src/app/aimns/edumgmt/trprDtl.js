/************************************************
 * @파일명 : trprDtl.js
 * @프로그램명 :  
 * @작성자 : Lee.Hye.Sun
 * @작성일자: 2022. 7. 11. 오후 3:05:51
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/** @type cpr.data.DataMap */
var userInfoMap = util.Auth.getUserInfo(app);
var userInfo = userInfoMap.getDatas();

var isSave = false;

var trprInfoNo = null;
var trprCaseMngNo = null;
var trprCaseMngOdrno = null;
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday = vdTodayDate.substring(0, 4) + vdTodayDate.substring(5, 7) + vdTodayDate.substring(8, 10); // 오늘일자(YYYYMMDD)

//=================================================================================
// [Function]
//================================================================================= 

function callCommCd() {
    
    util.Submit.send(app, "subCombo", function() {
        
    });
    
}

/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess) {
        if (pbSuccess) {
            
            //취업정보
            util.Submit.send(app, "subEmpymnInfo", function(pbSuccess) {});
            //학력상태
            util.Submit.send(app, "subAcbgStts", function(pbSuccess) {});
            //자격정보
            util.Submit.send(app, "subQlfcInfo", function(pbSuccess) {});
            
            util.Control.redraw(app, "grpData");
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            setDtlCrud("READ");
        }
    });
}

function setDtlData(psType, psData) {
    isSave = false;
    //목록에서 받아온 값 세팅
    app.lookup("dmSearch").setValue("TRPR_INFO_NO", psData.TRPR_INFO_NO);
    app.lookup("dmParam").build(psData);
    app.lookup("dmDetail").setValue("TRPR_INFO_NO", psData.TRPR_INFO_NO);
    doList();
}
exports.setDtlData = setDtlData;

/**
 * 데이터 저장
 */
function doSave(psStatus) {
    var grd2 = app.lookup("grd2");
    var grd3 = app.lookup("grd3");
    var grd4 = app.lookup("grd4");
    
    app.lookup("dmDetail").setValue("TYPE", "u");
    app.lookup("dmDetail").setValue("CASE_MNG_SE_CD", "04");
    
    //취업정보
    for (var idx = 0; idx < grd3.getRowCount(); idx++) {
        app.lookup("dsEmpymnInfo").setValue(idx, "OUTC_SE_CD", 1);
    }
    
    //자격정보
    for (var idx = 0; idx < grd2.getRowCount(); idx++) {
        app.lookup("dsQlfcInfo").setValue(idx, "OUTC_SE_CD", 1);
    }
    
    //학위취득
    for (var idx = 0; idx < grd4.getRowCount(); idx++) {
        app.lookup("dsAcbgStts").setValue(idx, "OUTC_SE_CD", 1);
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            isSave = true;
            
            var checkdelRow = "0";
            
            for (var idx = 0; idx < grd2.getRowCount(); idx++) {
                if (grd2.getRowState(idx) == cpr.data.tabledata.RowState.DELETED) {
                    checkdelRow = "1";
                }
            }
            
            for (var idx = 0; idx < grd3.getRowCount(); idx++) {
                if (grd3.getRowState(idx) == cpr.data.tabledata.RowState.DELETED) {
                    checkdelRow = "1";
                }
            }
            
            for (var idx = 0; idx < grd4.getRowCount(); idx++) {
                if (grd4.getRowState(idx) == cpr.data.tabledata.RowState.DELETED) {
                    checkdelRow = "1";
                }
            }
            
            if (checkdelRow == "1") {
                util.Msg.confirm(app, "INF-M000", "삭제된 행이 있습니다. 저장 하시겠습니까?", function() {
                    
                    util.Msg.alert(app, "INF-M000", "저장 되었습니다.");
                    
                    trprInfoNo = app.lookup("subSave").getMetadata("TRPR_INFO_NO");
                    app.lookup("dmSearch").setValue("TRPR_INFO_NO", trprInfoNo);
                    
                    doList("save");
                    
                    setDtlCrud("READ");
                });
            } else {
                util.Msg.alert(app, "INF-M000", "저장 되었습니다.");
                
                trprInfoNo = app.lookup("subSave").getMetadata("TRPR_INFO_NO");
                app.lookup("dmSearch").setValue("TRPR_INFO_NO", trprInfoNo);
                
                doList("save");
                
                setDtlCrud("READ");
            }
            
        } else {
            util.Msg.alert(app, "저장실패");
        }
    });
}

function setDtlCrud(psType) {
    
    setBtnVisible(psType);
    
    if (psType == "READ") {
        
        util.Control.setReadOnly(app, true, "grpData");
        app.lookup("opt2").focus();
        
    } else {
        if (psType == "CREATE") {
            
            app.lookup("opt2").focus();
            
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            
        } else if (psType == "UPDATE") {
            
            util.Control.setReadOnly(app, false, "grpData");
            app.lookup("mse_TRPR_TELNO").focus();
        }
    }
    util.Control.redraw(app, "grpData");
}

//function setBtnVisible(psType){
//    if(psType == "READ"){
//        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
//        util.Control.setVisible(app, true, ["btnList", "btnRevise"]);
//    }else if(psType == "UPDATE") {
//        util.Control.setVisible(app, false, ["btnRevise", "btnList"]);
//        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
//    }else if(psType == "LIST") {
//        util.Control.setVisible(app, false, ["btnList", "btnRevise", "btnSave", "btnRestore"]);
//    }else {
//        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
//        util.Control.setVisible(app, true, ["btnList", "btnRevise"]);
//    }   
//}

function setBtnVisible(psType) {
    if (psType == "READ") {
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, "btnList");
    } else if (psType == "UPDATE") {
        util.Control.setVisible(app, false, ["btnRevise", "btnList"]);
        util.Control.setVisible(app, true, ["btnSave", "btnRestore"]);
    } else if (psType == "LIST") {
        util.Control.setVisible(app, false, ["btnList", "btnRevise", "btnSave", "btnRestore"]);
    } else {
        util.Control.setVisible(app, false, ["btnSave", "btnRestore"]);
        util.Control.setVisible(app, true, "btnList");
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad() {
    callCommCd();
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid2Insert2(e) {
    //자격증 행추가
    var grd2 = app.lookup("grd2");
    var idx = grd2.getSelectedRowIndex();
    
    if (!ValueUtil.isNull(trprInfoNo)) {
        grd2.setCellValue(idx, "TRPR_INFO_NO", trprInfoNo);
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid3Insert(e) {
    //취업정보 행추가
    var grd3 = app.lookup("grd3");
    var idx = grd3.getSelectedRowIndex();
    
    if (!ValueUtil.isNull(trprInfoNo)) {
        grd3.setCellValue(idx, "TRPR_INFO_NO", trprInfoNo);
    }
}

/*
 * 사용자 정의 컨트롤에서 insert 이벤트 발생 시 호출.
 * 신규 클릭 이벤트
 */
function onComBtnGrid4Insert(e) {
    var grd4 = app.lookup("grd4");
    var idx = grd4.getSelectedRowIndex();
    var dmDetail = app.lookup("dmDetail")
    
    if (!ValueUtil.isNull(trprInfoNo)) {
        grd4.setCellValue(idx, "TRPR_INFO_NO", trprInfoNo);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e) {
    
    util.Dialog.open(app, "app/itgcm/bizcmmns/popup/sggInqPop", "시군구 조회", 1200, 600, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        var selIdx = app.lookup("grd3").getSelectedRowIndex();
        
        if (!ValueUtil.isNull(voReturnVal)) {
            //리턴값 설정
            var dsEmpymnInfo = app.lookup("dsEmpymnInfo");
            
            dsEmpymnInfo.setValue(selIdx, "SGG_CD", voReturnVal["SGG_CD"]); //시군구코드
            dsEmpymnInfo.setValue(selIdx, "SGG_NM", voReturnVal["RGN_NM"]); //시군구명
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
    
    if (!util.validate(app, "grd4", "modify", "필수체크")) return false;
    if (!util.validate(app, "grd3", "modify", "필수체크")) return false;
    if (!util.validate(app, "grd2", "modify", "필수체크")) return false;
    
    doSave();
}

/*
 * "목록" 버튼(btnList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnListClick(e) {
    var hostApp = app.getHostAppInstance()
    
    app.getContainer().scrollTo(0, 0);
    if (hostApp.hasAppMethod("selectMdiItem"))
        hostApp.callAppMethod("selectMdiItem", 1, isSave);
}

/*
 * "수정" 버튼(btnRevise)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnReviseClick(e) {
    var btnRevise = e.control;
    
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
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    var grd2 = app.lookup("grd2");
    var grd3 = app.lookup("grd3");
    var grd4 = app.lookup("grd4");
    grd2.revertData();
    grd3.revertData();
    grd4.revertData();
    
    setDtlCrud("READ");
    util.Control.redraw(app, "grpData");
}
