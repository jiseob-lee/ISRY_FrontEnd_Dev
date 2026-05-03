/************************************************
 * @파일명 : trprInfoInqPop.clx.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 5. 11. 오전 9:19:44
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 수정: Kim.Myeong.Hee 2022.08.10
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
var vsYear        = moment().subtract(0, "months").format("YYYY");          // 올해(YYYY)
var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관번호
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무
//=================================================================================
// [Function]
//================================================================================= 	


/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    // 화면 목록 호출
    doList();
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var voInitValue = app.getHostProperty("initValue");
    var dmSearch = app.lookup("dmSearch");
    dmSearch.setValue("BIZ_YR", vsYear);
    dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    dmSearch.setValue("INST_NO", instNo);
    util.Control.redraw(app, "grpSearch");
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            doList();
        }
    });
    
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    app.close();
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    doList();    
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch2Clear(e){
    var comBtnSearch2 = e.control;
    var dmSearch = app.lookup("dmSearch");
    dmSearch.clear();
    dmSearch.setValue("BIZ_YR", vsYear);
    dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwk);
    dmSearch.setValue("ING_FNSH", 1);
        
    util.Control.redraw(app, "grpSearch");
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdExcnSrvcBizClListRowDblclick(e){
    var grdExcnSrvcBizClList = e.control;
    selectRow();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;
    if(app.lookup("grdExcnSrvcBizClList").getSelectedRowIndex() < 0){
        util.Msg.alert(app, "실행서비스 세부사업을 선택하세요.");
        return;
    } else {
        selectRow();    
    }
    
}

function selectRow(){
    var nRow = app.lookup("grdExcnSrvcBizClList").getSelectedRowIndex();
    var voRowData = util.Grid.getDataRow(app, "grdExcnSrvcBizClList", nRow).getRowData();
    app.close(voRowData);
}
