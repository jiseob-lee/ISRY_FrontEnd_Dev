/************************************************
 * @파일명 : SurvshtList.js
 * @프로그램명 :  
 * @작성자 : kim.seong.gyu
 * @작성일자: 2022. 5. 03
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022.07.21 Cha.Yoon.Hee 디자인 수정]
 * [2022.07.28 Cha.Yoon.Hee 디자인 수정]
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = "";
var untTaskwk = "";

//var vsFormat      = app.getAppProperty("format");
//var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
//var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)


var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)            
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var vsBefore3Month  = moment(vdTodayDate).subtract(1, "month").format("YYYYMMDD");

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
        app.lookup("grpFltBtns").visible = true;
    } else if (pnItemId == 2) {
        app.lookup("grpFltBtns").visible = false;
    } else if (pnItemId == 3) {
        app.lookup("grpFltBtns").visible = false;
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
    
    
//    var voDsMap = app.lookup("dmSearchParam");
//    voDsMap.setValue( "startDate",   vsBefore3Month);
//    voDsMap.setValue( "endDate",      vsToday);

    untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
    untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
    
    //untTaskwk = "U08";
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            
            if( untTaskwk != "U15" ){
                app.lookup("cmbSearch3").readOnly = true;
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            }else{
                app.lookup("dmSearchParam").setValue("UNT_TASKWK_SE_CD", "");
                app.lookup("cmbSearch3").readOnly = false;
            }
            
            //검색조건 공통코드조회
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
            //var dmSearchParam = app.lookup("dmSearchParam");
            //dmSearchParam.setValue( "startDate" , vsToday - 10000);
            //dmSearchParam.setValue( "endDate" ,  vsToday);
            util.Control.redraw(app, "grpSearch");
        }
    });
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) { 
    util.DataMap.setValue(app, "dmPage", "pageNo", 1);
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
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;
    app.lookup("dmSearchParam").reset();
    util.Control.redraw(app, "grpSearch");
    
    doList();
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e) {
    var grdList = e.control;
    
    if (e.cellIndex == 0) return;
    
    var voRowData = util.Grid.getDataRow(app, "grdList").getRowData();
    var emb = app.lookup("embapp1");
    var prslDt = voRowData["PRSL_DT"];
    var inoDocEsntalNo = voRowData["INO_DOC_ESNTAL_NO"];
    
    if (!prslDt) {
        util.DataMap.setValue(app, "dmSave", "INO_DOC_ESNTAL_NO", inoDocEsntalNo);
        var vo = util.DataMap.getValue(app, "dmSave", "INO_DOC_ESNTAL_NO");
        util.Submit.send(app, "subUpdate", function(pbSuccess) {
            if (pbSuccess) {
                console.log("subUpdate start !!");
            }
        });
    }
    
    selectMdiItem(3);
    emb.ready(function() {
        emb.setAppProperty("docDtl", voRowData);
    });
    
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
 * "문항 목록" 버튼(btnQesitmList)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnQesitmListClick(e){
    var btnQesitmList = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QesitmList", "설문 문항 목록", 940, 760, function(){
        doList();
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick2(e){
    var grdList = e.control;
    
    // var voRowData = util.Grid.getDataRow(app, "grdList").getRowData();
    var initValue = util.Grid.getDataRow(app, "grdList").getRowData();
    
    console.log("상세진입 팝업 호출 넘어가는 데이터", initValue);
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtMmnPopup", "설문지 관리", 940, 760, function(){
        // 닫았을때 이벤트 정리 
        doList();
    }, initValue);        
}

/*
 * "템플릿 복사" 버튼(btnQesitmList2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnQesitmList2Click(e){
    var btnQesitmList2 = e.control;
    
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/SurvshtCpTmptPopup", "설문지 템플릿 복사", 940, 760, function(){
        // 닫았을때 이벤트 정리 
        doList();
    });   
}
/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    var dmSearchParam = app.lookup("dmSearchParam");
    
    dmSearchParam.setValue("strSearchKey", "tit");
    dmSearchParam.setValue("strSearchData", "");
    //dmSearchParam.setValue( "startDate" , vsToday - 10000);
    //dmSearchParam.setValue( "endDate" ,  vsToday);
    dmSearchParam.setValue( "startDate" , "");
    dmSearchParam.setValue( "endDate" ,  "");
            
    util.Control.redraw(app, ["grpSearch"]);
}
