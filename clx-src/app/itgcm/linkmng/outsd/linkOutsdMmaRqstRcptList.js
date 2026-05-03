/************************************************
 * @파일명 : linkOutsdMmaRqstRcptList.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 28. 오전 10:25:14
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value;   // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)


var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
//var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", "");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

var msCrudType    = "READ"; // step에 따른 탭 상태
var vsDscsnNo     = "";     // 상담번호
var vsDscsnNo     = "";     // 상담번호
var vsUneartType  = "04";   // 발굴유형구분코드 체크(01:발굴,02:아웃리치,03:긴급개입,04:연계)
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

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
        
    });
}

/**
 * 조회 기능 처리
 */
function search() {
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/**
 * 데이터 저장
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
		}
	});
}


/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
        }
               
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var VoDsMap = app.lookup("dmSearch");
    VoDsMap.setValue("RQST_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    VoDsMap.setValue("RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    //	// 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
        }
    });
    doList();
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
	
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdList", "CRM", search)) return false;
    
    search();   
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	
	util.DataMap.setValue(app, "dmSearch", "RQST_BGNG_YMD", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
	util.DataMap.setValue(app, "dmSearch", "RQST_END_YMD", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
	
	util.Control.redraw(app, "grpSearch");
}



/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){

    var grdList = e.control;

    var vnRowData   = grdList.getSelectedRow().getRowData();
    var detailUrl   = "app/itgcm/linkmng/outsd/linkOutsdMmaRqstRcptPrcs";
    var detailTitle = "병역의무자 상담지원 의뢰접수 처리";

    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    //"type" : sType,
                    //"data" : vnRowData
    
                    "type": "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                //"type" : sType,
                //"data" : vnRowData

                "type": "READ",
                "data": vnRowData
            });
        }
    });
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    search();
}
