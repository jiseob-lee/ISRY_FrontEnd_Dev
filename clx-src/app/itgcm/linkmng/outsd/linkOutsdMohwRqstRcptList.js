/************************************************
 * @파일명 : linkOutsdMohwTrprRqstList.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 29. 오전 10:55:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsSysMonth = moment(vdTodayDate).format("YYYYMM"); // 당월
var vsCurrentYear = moment().subtract(0, "months").format("YYYY"); // 올해연도(YYYY)

var userId = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
        app.lookup("ipb_TRPR_FLNM").focus();
    });
}

/**
 * 데이터 저장
 */
function doSave() {
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            doList("save");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(e){
    
    //  // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "RQST_START_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);
    
    util.Control.redraw(app, "grpSearch");
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrpRqstRcptListRowDblclick(e) {
    var grpRqstRcptList = e.control;
    
    var vnRowData = grpRqstRcptList.getSelectedRow().getRowData();
    var detailUrl = "app/itgcm/linkmng/outsd/linkOutsdMohwRqstRcpt";
    var detailTitle = "연계대상자의뢰 접수(복지부 → 여가부)";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type": "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type": "READ",
                "data": vnRowData
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearchClear(e) {
    var comBtnSearch = e.control;
    
    util.DataMap.reset(app, "dmSearch");
    util.DataMap.setValue(app, "dmSearch", "RQST_START_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearch", "RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.DataMap.setValue(app, "dmSearch", "UNT_TASKWK_SE_CD", untTaskwk);
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e) {
    var comBtnSearch = e.control;
    
    doList();
}

// 인풋 박스의 키보드 up 이벤트에 대하여
function onIpb1Keyup(e) {
    if (e.keyCode == 13) {
        doList(); // 리스트 목록 가져오는 함수 호출
    }
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

