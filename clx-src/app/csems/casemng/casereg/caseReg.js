/************************************************
 * @파일명 : csemsCaseRegDetail.js
 * @프로그램명 :  
 * @작성자 : Lee.Seung.Yeon
 * @작성일자: 2022. 10. 20. 오후 4:53:13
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
    
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_NO", poData1);
    util.DataMap.setValue(app, "dmSearch", "CASE_MNG_ODRNO", poData2);
    
    sCaseMngNo = poData1;
    sCaseMngOdrno = poData2;
    
    app.getHostAppInstance().getAllDataControls().forEach(function(ctrl) {
        if (ctrl.type == "dataset") {
            if (ctrl.id == "dsDetailInfo") {
                util.DataMap.setValue(app, "dmSearch", "TRPR_INFO_NO", ctrl.getValue(0, "TRPR_INFO_NO"));
            }
        }
    });
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            app.lookup("dmSearch").setValue("APLY_RCPT_SN", app.lookup("dsDrfstfTakngInfo").getValue(0, "APLY_RCPT_SN"));
            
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
    
    if (msCrudType == "READ") {
        util.Control.setEnable(app, false, ["btn1", "btn2"]);
    } else if (msCrudType == "UPDATE") {
        util.Control.setEnable(app, true, ["btn1", "btn2"]);
    }
}
exports.setDtlStts = setDtlStts;

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    var msCrudType = app.getHostAppInstance().getAppProperty("msCrudType");
    
    setDtlStts(msCrudType);
}

/*
 * "의뢰정보" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var detailUrl = "app/csems/mngrpage/aplcnttrprdtlinfomng/pop/ptcptReqstdAplcntPop";
    var datailTitle = "의뢰정보";
    var voDmSearch = app.lookup("dmSearch");
    var voInitValue = {
        initValue: voDmSearch.getDatas()
    };
    
    if (ValueUtil.isNull(voInitValue.initValue["APLY_RCPT_SN"])) {
        util.Msg.alert(app, "참가신청서가 작성되지 않은 대상자 입니다.\n참가신청서를 먼저 작성해 주세요.");
        return false
    }
    util.Dialog.open(app, detailUrl, datailTitle, 1280, 600, function( /*cpr.events.CUIEvent*/ e) {
    }, voInitValue);
}

/*
 * "입소접수정보" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e) {
    var detailUrl = "app/csems/mngrpage/aplcnttrprmng/entrncAplyMng";
    var datailTitle = "입소접수정보";
    var voDmSearch = app.lookup("dmSearch");
    
    if (ValueUtil.isNull(voDmSearch.getValue("APLY_RCPT_SN"))) {
        util.Msg.alert(app, "참가신청서가 작성되지 않은 대상자 입니다.\n참가신청서를 먼저 작성해 주세요.");
        return false
    }
    
    util.openMainMenu(app, detailUrl, datailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                var voEmbApp = pcEmb.getEmbeddedAppInstance();
                
                if (voEmbApp.hasAppMethod("setDtlData")) {
                    voEmbApp.callAppMethod("setDtlData", "READ", app.lookup("dmSearch").getDatas());
                }
            })
        } else {
            var voEmbApp = pcEmb.getEmbeddedAppInstance();
            
            if (voEmbApp.hasAppMethod("setDtlData")) {
                voEmbApp.callAppMethod("setDtlData", "READ", app.lookup("dmSearch").getDatas());
            }
        }
    });
}