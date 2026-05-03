/************************************************
 * @파일명 : DocRcptnList.js
 * @프로그램명 :  
 * @작성자 : Park.Kyu.Young
 * @작성일자: 2022. 4. 20. 오후 02:15:34
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 디자인 : Kim.Myeong.Hee 2022-7-28
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat = app.getAppProperty("format");
var vdTodayDate = moment().format(vsFormat); // 오늘일자
var vsToday = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)            
var vsSysMonth = moment(vdTodayDate).format("YYYYMM"); // 당월
var vsBefore3Month = moment(vdTodayDate).subtract(3, "month").format("YYYYMMDD");

//=================================================================================
// [Function]
//================================================================================= 

/**
 * MDI 탭 아이템을 선택합니다.
 * @param {Number} pnItemId 아이템 ID
 */
function selectMdiItem(pnItemId) {
    
    util.Tab.setSelectedTabItemById(app, "mdi", pnItemId);
    
    if (pnItemId == 1) {
        doList();
    }
    
}
exports.selectMdiItem = selectMdiItem;

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(e) {
    
    app.lookup("cmbSearch").selectItem(0);
    
    var voDsMap = app.lookup("dmSearchParam");
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    voDsMap.setValue("IOBX_SE_CD", "O");
    
    util.Control.redraw(app, "grpSearchContents");
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            if (psStatus == "save") {
                //갱신되 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
            
            console.log("################ 목록 데이터");
            console.log(app.lookup("dsList").getRowDataRanged());
        }
    });
}
exports.doList = doList;

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e) {
    var btnSearch = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndexPagechange(e) {
    var comPageIndex = e.control;
    
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.notify(app, "INF-M001");
        }
    });
}

/*
 * "문서쓰기" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e) {
    var btnSave = e.control;
    
    selectMdiItem(2);
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    //app.lookup("dmSearchParam").reset();
    
    var voDsMap = app.lookup("dmSearchParam");
    voDsMap.reset();
    voDsMap.setValue("START_DATE", vsBefore3Month);
    voDsMap.setValue("END_DATE", vsToday);
    
    //util.Control.redraw(app, "grpSearch");
    
    util.Control.redraw(app, "grpSearchContents");
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 save 이벤트 발생 시 호출.
 * 저장 클릭 이벤트
 */
function onComBtnGridSave(e) {
    var comBtnGrid = e.control;
    
    util.Submit.send(app, "subSave", function(pbSuccess) {
        if (pbSuccess) {
            
            doList();
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e) {
    var btnSearch = e.control;
    //var dmSearch = app.lookup("dmSearchParam");
    
    var voDsMap = app.lookup("dmSearchParam");
    voDsMap.reset();
    voDsMap.setValue("START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue("END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    voDsMap.setValue("strSearchKey", "00");
    voDsMap.setValue("strSearchData", "");
    voDsMap.setValue("IOBX_SE_CD", "O");
    
    app.lookup("grpSearchContents").redraw();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e) {
    var grdList = e.control;
    
    if (e.cellIndex == 0) return;
    var voRowData = util.Grid.getDataRow(app, "grdList").getRowData();
    var emb = app.lookup("embapp1");
    var prslDt = voRowData["PRSL_DT"];
    var inoDocEsntalNo = voRowData["INO_DOC_ESNTAL_NO"];
    util.DataMap.setValue(app, "dmSave", "INO_DOC_ESNTAL_NO", inoDocEsntalNo);
    var vo = util.DataMap.getValue(app, "dmSave", "INO_DOC_ESNTAL_NO");
    util.Submit.send(app, "subUpdate", function(pbSuccess) {
        if (pbSuccess) {}
    });
    // console.log("여기 들어옴");
    console.log("voRowData = ", voRowData);
    selectMdiItem(3);
    emb.ready(function() {
        emb.setAppProperty("docRcptnDtl", voRowData);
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

//메인화면에서 호출
function mainCall(paramData) {
    var emb = app.lookup("embapp1");
    var prslDt = paramData["PRSL_DT"];
    var inoDocEsntalNo = paramData["INO_DOC_ESNTAL_NO"];
    if (!prslDt) {
        util.DataMap.setValue(app, "dmSave", "INO_DOC_ESNTAL_NO", inoDocEsntalNo);
        var vo = util.DataMap.getValue(app, "dmSave", "INO_DOC_ESNTAL_NO");
        util.Submit.send(app, "subUpdate", function(pbSuccess) {
            if (pbSuccess) {
                
            }
        });
    }
    selectMdiItem(3);
    emb.ready(function() {
        emb.setAppProperty("docRcptnDtl", paramData);
    });
}
exports.mainCall = mainCall;