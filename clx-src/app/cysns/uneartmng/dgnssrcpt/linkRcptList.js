/************************************************
 * @파일명     : dscsnUneartList.js
 * @프로그램명 : 발굴 목록조회 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 5. 16. 오후 4:55:52
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.05.16 : Kwon.Min.Seo] 최초작성 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsSysMenuNo = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth = moment(vdTodayDate).format("YYYYMM"); // 당월
var vsSysYear = moment(vdTodayDate).format("YYYY"); // 당해
var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var msCrudType = "READ"; // step에 따른 탭 상태
var vsDscsnNo = ""; // 상담번호
var vsDscsnNo = ""; // 상담번호
var vsUneartType = "04"; // 발굴유형구분코드 체크(01:발굴,02:아웃리치,03:긴급개입,04:연계)
var menuValue;
var twoWeeks = false; // 의뢰신청 후 2주 경과 여부
//=================================================================================
// [Function]
//================================================================================= 
/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
//    console.log(app.lookup("dmSearch").getValue("TWO_WEEKS"));
    //조회 서브미션 호출
    //app.lookup("dsList").clearData();
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                var vcGrdList = app.lookup("grdList");
                var vsRowCnt = vcGrdList.getRowCount();
                if (vsRowCnt == 0) {
                    util.Msg.notify(app, "INF-M000", "조회 할 자료가 없습니다!");
                } else {
                    //조회되었습니다.
                    util.Msg.notify(app, "INF-M001");
                }
            }
//            // 2주 경과 여부 체크
//            var dsList = app.lookup("dsList");
//            for(var i = 0; i < dsList.getRowCount(); i++){
//                var rcptSeCd = dsList.getValue(i, "RCPT_SE_CD"); //접수상태
//                var rqstYmd = dsList.getValue(i, "RQST_YMD"); //의뢰일자
//                var rcptYmd = dsList.getValue(i, "RCPT_YMD"); //접수일자
//                var firstRcptYmd = dsList.getValue(i, "FIRST_RCPT_YMD"); //최초접수일자
//                if(rcptSeCd == "11" || rcptSeCd == "22"){ // 의뢰신청, 접수승인취소
//                    dsList.setValue(i, "RCPT_YMD", "");
//                    dsList.setValue(i, "TWO_WEEKS", bTwoWeeks(rqstYmd, vsToday));
//                } else if(rcptSeCd == "21" || rcptSeCd == "30" || rcptSeCd == "40"){ // 접수승인,반려,타기관이송
//                    dsList.setValue(i, "TWO_WEEKS", bTwoWeeks(rqstYmd, rcptYmd));
//                } 
//            }
            //onCbx1ValueChange();
        }
    });
    app.lookup("grdList").redraw();
}

// 2주 경과 여부 확인
function bTwoWeeks(day1, day2){
    var fromDay = moment(day1).add(13, "day").format("YYYYMMDD");
    if(fromDay >= day2){    // 2주 기한 내 처리
        return false; 
    } else {                // 2주가 경과 됨       
        return true; 
    }
}

/*
 * "연계서비스 등록" 버튼(btnEmrgIntrvn3)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnEmrgIntrvn3Click(e) {
    var btnEmrgIntrvn3 = e.control;
    
    var detailUrl = "app/itgcm/linkmng/outsd/linkOutsdSrvcReg";
    var detailTitle = "연계서비스접수등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "CREATE"
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE"
            });
        }
    });
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    //    var menuValue = app.getAppProperty("PARA_CN");
    
    var dmSearch = app.lookup("dmSearch");
    
    menuValue = app.getAppProperty("PARA_CN") || '';
    
    var initValue = app.getAppProperty("data");
    //    app.lookup("dmSearch").setValue("PRNMNT_USE_BGNG_YMD", DateUtil.addDate(vsToday, -30));
    app.lookup("dmSearch").setValue("PRNMNT_USE_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("PRNMNT_USE_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);
    
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            if (!!menuValue) {
                dmSearch.setValue("LINK_TYPE_CD", menuValue.split(',')[0]);
            }
            
            if (initValue != null) {
                dmSearch.setValue("LINK_TYPE_CD", initValue["LINK_TYPE_CD"]);
                dmSearch.setValue("RCPT_SE_CD", initValue["RCPT_SE_CD"]);
            }
            
            if (menuValue.indexOf("경찰") > 0) {
                dmSearch.setValue("PIC_YN", "Y");
            } else {
                dmSearch.setValue("PIC_YN", "");
            }
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e) {
    //var comBtnSearch1 = e.control;
    var dmSearch = app.lookup("dmSearch");
    
    if ("" == dmSearch.getValue("RQST_TRPR_INFO_NM")) {
        dmSearch.setValue("RQST_TRPR_INFO_NO", "");
    }
    if ("" == dmSearch.getValue("CLINT_NM")) {
        dmSearch.setValue("CLINT_NO", "");
    }
    if ("" == dmSearch.getValue("RQST_INST_NM")) {
        dmSearch.setValue("RQST_INST_NO", "");
    }
    if ("" == dmSearch.getValue("RCPT_INST_NM")) {
        dmSearch.setValue("RCPT_INST_NO", "");
    }
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e) {
    var comBtnSearch1 = e.control;
    
    // 1. 검색조건을 담은 데이터map 초기화
    app.lookup("dmSearch").reset();
  
    // 2.검색조건 등록일자 값 셋팅 

    app.lookup("dmSearch").setValue("PRNMNT_USE_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    app.lookup("dmSearch").setValue("PRNMNT_USE_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    app.lookup("dmSearch").setValue("UNT_TASKWK_SE_CD", untTaskwk);

    // 3. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 4.조회 버튼 클릭                       
   util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");            
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = e.control;
    var btnEmrgIntrvn3 = e.control;
    
    var vnRowData = grdList.getSelectedRow().getRowData();
    var linkType = vnRowData["LINK_TYPE_SE_CD"];
    var detailUrl = "";
    var detailTitle = "";
    
    if (linkType == '07') { //학교진단조사
        detailUrl = "app/cysns/uneartmng/dgnssrcpt/schlDgnssRcptPrcsInsert";
        detailTitle = "학교진단조사";
    } else if (linkType == '08') { //유관기관진단조사
        detailUrl = "app/cysns/uneartmng/dgnssrcpt/relaInstRcptPrcsInsert";
        detailTitle = "유관기관진단조사";
    } else if (linkType == '09') { //센터진단조사
        detailUrl = "app/cysns/uneartmng/dgnssrcpt/relaInstRcptPrcsInsert";
        detailTitle = "센터진단조사";
    } else {
        detailUrl = "app/itgcm/linkmng/outsd/linkOutsdSrvcReg";
        detailTitle = "연계접수등록";
    }
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                
                pcEmb.setAppProperties({
                    "type": "CREATE",
                    "data": vnRowData,
                    "menuValue": menuValue
                });
                
            })
        } else {
            pcEmb.setAppProperties({
                "type": "CREATE",
                "data": vnRowData,
                "menuValue": menuValue
            });
        }
        
        pcEmb.initValue = vnRowData;
        
        if (pcEmb.focusable) {
            var vsAppId = pcEmb.app.id;
            cpr.core.App.load(vsAppId, function(loadedApp) {
                if (loadedApp) {
                    pcEmb.getEmbeddedAppInstance().close();
                    pcEmb.app = loadedApp;
                }
            });
        }
    });
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e) {
    var comPageIndex1 = e.control;
    
    doList();
}

function reLoad(psParam) {
    var initValue = app.getAppProperty("data");
    var dmSearch = app.lookup("dmSearch");
    if (initValue != null) {
        dmSearch.setValue("LINK_TYPE_CD", initValue["LINK_TYPE_CD"]);
        dmSearch.setValue("RCPT_SE_CD", initValue["RCPT_SE_CD"]);
    }
    
    doList();
}
exports.reLoad = reLoad;

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg1SelectionChange(e){
    var cbg1 = e.control;
    
    //doList();
}
