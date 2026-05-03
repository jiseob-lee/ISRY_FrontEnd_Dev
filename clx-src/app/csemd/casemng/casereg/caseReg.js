/************************************************
 * @파일명 : csemdCaseRegDetail.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 9. 8. 오전 10:26:13
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//오늘날짜 설정
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat);
var vsToday = vdTodayDate.substring(0, 4) + vdTodayDate.substring(5, 7) + vdTodayDate.substring(8, 10); // 오늘일자(YYYYMMDD)

var sCaseMngNo = null;
var sCaseMngOdrno = null;

//=================================================================================
// [Function]
//================================================================================= 

function callList(poData1, poData2) {
    util.DataSet.clear(app, "dsDrfstfTakngInfo");
    
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO", poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", poData2);
    
    sCaseMngNo = poData1;
    sCaseMngOdrno = poData2;
    
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if (ctrl.type == "dataset") {
            if (ctrl.id == "dsDetailInfo") {
                app.lookup("cmb1").putValue(ctrl.getValue(0, "ALTMNT_GROUP_LCLAS_SE_CD"));
                app.lookup("cmb2").putValue(ctrl.getValue(0, "ALTMNT_GROUP_SCLAS_SE_CD"));
                
                app.lookup("cmb2").setFilter("getValue('UP_CMMNS_CD_VALUE') =='" + app.lookup("cmb1").value + "'");
                
                util.DataMap.setValue(app, "dmSearch", "TRPR_INFO_NO", ctrl.getValue(0, "TRPR_INFO_NO"));
            }
        }
    });
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            app.lookup("dmSearch").setValue("APLY_RCPT_SN", app.lookup("dsDrfstfTakngInfo").getValue(0, "APLY_RCPT_SN"));
            
            if (app.lookup("dsDrfstfTakngInfo").getRowCount() == 0)
                util.Control.setReadOnly(app, true, "grp2");
            else
                util.Control.setReadOnly(app, false, "grp2");
            
            app.lookup("grpDrfstfTakng").redraw();
            
        }
    });
}
exports.callList = callList;

function chkVal(poData1) {
    
    return true;
}
exports.chkVal = chkVal;

//버튼 활성화 이벤트
function setDtlStts(msCrudType) {
    console.log(msCrudType);
    
    if (msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btn1", "btn2", "btn3", "btn4", "btn5"]);
    } else if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btn1", "btn2", "btn3", "btn4", "btn5"]);
    }
}
exports.setDtlStts = setDtlStts;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e) {
    
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            util.Control.redraw(app, 'grpContsDef');
        }
    });
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e) {
    
    var cmb1 = e.control;
    
    var cmb2 = app.lookup("cmb2");
    cmb2.setFilter("getValue('UP_CMMNS_CD_VALUE') =='" + cmb1.value + "'");
    cmb2.putValue("");
    
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if (ctrl.type == "dataset") {
            if (ctrl.id == "dsDetailInfo") {
                ctrl.setValue(0, "ALTMNT_GROUP_LCLAS_SE_CD", app.lookup("cmb1").value);
            }
        }
    });
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e) {
    
    var cmb2 = e.control;
    
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if (ctrl.type == "dataset") {
            if (ctrl.id == "dsDetailInfo") {
                ctrl.setValue(0, "ALTMNT_GROUP_SCLAS_SE_CD", app.lookup("cmb2").value);
            }
        }
    });
}

/*
 * "의뢰정보" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var detailUrl = "app/csemd/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdMngrPop";
    var datailTitle = "의뢰정보";
    var voInitValue = {
        "trprInfoNo": app.lookup("dmSearch").getValue("TRPR_INFO_NO"),
        "aplyRcptSn": app.lookup("dmSearch").getValue("APLY_RCPT_SN")
    };
    
    if (ValueUtil.isNull(voInitValue["aplyRcptSn"])) {
        util.Msg.alert(app, "입교신청서가 작성되지 않은 대상자 입니다.\n입교신청서를 먼저 작성해 주세요.");
        return false
    }
    util.Dialog.open(app, detailUrl, datailTitle, 1280, 600, function( /*cpr.events.CUIEvent*/ e) {
        
    }, voInitValue);
    
}

/*
 * "안정도관찰지" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var detailUrl = "app/csemd/mngrpage/aplcnttrprdtlinfomng/EnstObservRealmmList"
    var datailTitle = "안정도관찰지";
    var voInitValue = {
        "CASE_MNG_NO": sCaseMngNo,
        "CASE_MNG_ODRNO": sCaseMngOdrno
    };
    
    if (ValueUtil.isNull(voInitValue["CASE_MNG_NO"])) {
        util.Msg.alert(app, "사례등록을 먼저 진행해 주세요.");
        return false
    }
    
    util.openMainMenu(app, detailUrl, datailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "initValue": voInitValue
                });
            })
        } else {
            pcEmb.setAppProperties({
                "initValue": voInitValue
            });
        }
    });
}

/*
 * "문제행동 발생 보고서" 버튼(btn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn3Click(e) {
    var detailUrl = "app/csemd/mngrpage/aplcnttrprdtlinfomng/ProbleRepoList";
    var datailTitle = "문제행동 발생";
    var voInitValue = {
        "CASE_MNG_NO": sCaseMngNo,
        "CASE_MNG_ODRNO": sCaseMngOdrno
    };
    
    if (ValueUtil.isNull(voInitValue["CASE_MNG_NO"])) {
        util.Msg.alert(app, "사례등록을 먼저 진행해 주세요.");
        return false
    }
    
    util.openMainMenu(app, detailUrl, datailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "initValue": voInitValue
                });
            })
        } else {
            pcEmb.setAppProperties({
                "initValue": voInitValue
            });
        }
    });
}

/*
 * "심리평가보고서" 버튼(btn4)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn4Click(e) {
    var detailUrl = "app/csemd/mngrpage/aplcnttrprdtlinfomng/pop/PsycholReportPop";
    var datailTitle = "심리평가보고서";
    
    if (ValueUtil.isNull(app.lookup("dmSearch").getValue("CASE_MNG_NO"))) {
        util.Msg.alert(app, "사례등록을 먼저 진행해 주세요.");
        return false
    }
    
    util.openMainMenu(app, detailUrl, datailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                var voEmbApp = pcEmb.getEmbeddedAppInstance();
                
                if (voEmbApp.hasAppMethod("setDtlData")) {
                    voEmbApp.callAppMethod("setDtlData", "Tab", app.lookup("dmSearch").getDatas());
                }
            })
        } else {
            var voEmbApp = pcEmb.getEmbeddedAppInstance();
            
            if (voEmbApp.hasAppMethod("setDtlData")) {
                voEmbApp.callAppMethod("setDtlData", "Tab", app.lookup("dmSearch").getDatas());
            }
        }
    });
}

/*
 * "입교접수정보" 버튼(btn5)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn5Click(e) {
    var detailUrl = "app/csemd/mngrpage/aplcnttrprmng/entscAplyMng";
    var datailTitle = "입교접수정보";
    var voDmSearch = app.lookup("dmSearch");
    
    if (ValueUtil.isNull(voDmSearch.getValue("APLY_RCPT_SN"))) {
        util.Msg.alert(app, "입교신청서가 작성되지 않은 대상자 입니다.\n입교신청서를 먼저 작성해 주세요.");
        return false
    }
    util.openMainMenu(app, detailUrl, datailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                var voEmbApp = pcEmb.getEmbeddedAppInstance();
                
                if (voEmbApp.hasAppMethod("setDtlData")) {
                    voEmbApp.callAppMethod("setDtlData", "READ", voDmSearch.getDatas());
                }
            })
        } else {
            var voEmbApp = pcEmb.getEmbeddedAppInstance();
            
            if (voEmbApp.hasAppMethod("setDtlData")) {
                voEmbApp.callAppMethod("setDtlData", "READ", voDmSearch.getDatas());
            }
        }
    });
}