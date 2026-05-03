/************************************************
 * @파일명 : youthliferecodelist.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 7. 13. 오후 1:22:54
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 7. 15. Lee.Seung.Yeon
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4) + vdTodayDate.substring(5,7) + vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)
var userId        = util.Auth.getUserInfo(app, "USER_ID");              // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");              // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");      // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var inqButton     = util.Auth.getUserInfo(app, "INQ_BUTTON_USE_YN");        //조회버튼사용여부
var dtlInqButton  = util.Auth.getUserInfo(app, "DTL_INQ_BUTTON_USE_YN");    //상세버튼사용여부
var regButton     = util.Auth.getUserInfo(app, "REG_BUTTON_USE_YN");        //등록버튼사용여부
var mdfcnButton   = util.Auth.getUserInfo(app, "MDFCN_BUTTON_USE_YN");      //수정버튼사용여부
var delButton     = util.Auth.getUserInfo(app, "DEL_BUTTON_USE_YN");        //삭제버튼사용여부
var mngButton     = util.Auth.getUserInfo(app, "MNG_BUTTON_USE_YN");        //관리버튼사용여부
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

    var objDsMap     = app.lookup("dmSearch");

    util.DataSet.clear(app, "dsYngbgsStreList");

	//조회 서브미션 호출
	util.Submit.send(app, "subList", function(pbSuccess){
		if(pbSuccess) {
		    util.Control.redraw(app, "grpData");
		    
    		if(psStatus == "save") {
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
    //if (!util.validate(app, "grpSearch")) return false;

    doList();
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

/**
 * 삭제 기능 처리
 */
function delYouthLifeRecode()
{
    // 1. 삭제조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmYngbsInfo");

    var objGrd    = app.lookup("grdList");

    // 2. 삭제대상 ROW DATA 셋팅
    var vnRowData = objGrd.getSelectedRow().getRowData();

    var voDsMap = app.lookup("dmYngbsInfo");
    if(vnRowData != null) {
        if(vnRowData.WRITE_CNT > 0) {
            util.Msg.confirm(app, "CRM-M016", "등록된 청소년생활기록부", function() {
                voDsMap.setValue("CASE_MNG_NO"   , vnRowData.INDV_DSCSN_REQSTD_NO);
                voDsMap.setValue("CASE_MNG_ODRNO", vnRowData.CASE_MNG_ODRNO);

                util.Submit.send(app, "subDelete", function(pbSuccess) {
                    if(pbSuccess) {

                        doList("save");
                    }
                });
            });
        } else {
            util.Msg.alert(app, "등록된 청소년생활기록부가 존재하지 않습니다.");
        }
    }
}

//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    //년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue( "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.Control.redraw(app, "grpSearch");

    /*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {

        voDsMap.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd); // UNT_TASKWK_SE_CD : 단위업무구분코드
            
        doList();
    });	
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){

    // 1. 검색조건을 담은 데이터map 초기화
    util.DataMap.reset(app, "dmSearch");

    // 3.검색조건 사례기간 값 셋팅 (현재날짜 기준 from 현재날짜 기준 1달 전 to 현재날짜)
    var voDsMap = app.lookup("dmSearch");

    voDsMap.setValue( "START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    voDsMap.setValue( "END_DATE"  , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
    // 4. 검색조건 컨트롤 갱신
    util.Control.redraw(app, "grpSearch");

    // 5. 이전검색 그리드 데이터셋 클리어
    //util.DataSet.clear(app, "dsYngbgsStreList");
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){    
    
    search();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    // 2023-02-21 권한에 따른 이벤트 처리
    if(dtlInqButton != "Y"){ // 상세보기 권한 없음
        util.Msg.alert(app, "상세보기 권한이 없습니다.");
        return;
    }
    var grdList = e.control;
    
    var vnRowData = grdList.getSelectedRow().getRowData();
    var modyYn = "N"
    if(regButton == "Y" || mdfcnButton == "Y"){ // 등록 또는 수정 권한이 있으면 수정 가능
        modyYn = "Y";
    }
    util.openMainMenu(app, "app/drmgs/yngbgs/youthLifeRecodeDetail.clx", "청소년생활기록부 상세", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                //debugger;
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data" : vnRowData,
                    "mdfcnButton" : modyYn // 수정권한
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data" : vnRowData,
                "mdfcnButton" : modyYn // 수정권한
            });
        }
    });
}

/*
 * 그리드에서 cell-click 이벤트 발생 시 호출.
 * Grid의 Cell 클릭시 발생하는 이벤트.
 */
function onGrdListCellClick(e){

    var grdList = e.control;
    var dsYngbgsStreList = app.lookup("dsYngbgsStreList");
    var writeCnt = dsYngbgsStreList.getValue(e.rowIndex, "WRITE_CNT");
    if(writeCnt == 0){
        return;
    }
    //출력
    if(e.cellIndex == 17) {
        var vnRowData = grdList.getSelectedRow().getRowData();
        vnRowData.FILE_INFO = "/upfile/" + vnRowData.FILE_INFO;
        
        var profile = util.Auth.getUserInfo(app, "PROFILE"); // 서버 PROFILE
            
        var domain = "";
        
        switch (profile) {
            case "local": // 로컬호스트
                domain = "http://localhost:8880/ISRY_BackEnd";
                break;
            case "dev2": // 개발서버 : 톰캣, JBoss
                if (location.href.indexOf("/ISRY_BackEnd") > -1) {
                    domain = "http://10.33.2.59:8880";
                } else {
                    domain = "http://10.33.2.59";
                }
                break;
            case "real1": // 행정망 운영
                domain = "http://10.188.131.154";
                break;
            case "real2": // 인터넷망 운영 
                domain = "https://gov.youthsafety.go.kr";
                break;
            case "pre": // 인터넷망 스테이징 운영 
                domain = "https://pre.youthsafety.go.kr";
                break;
            default:
                break;
        }
            
        vnRowData.FILE_INFO = domain + vnRowData.FILE_INFO;
        vnRowData.OFFCS_INST_NO = vnRowData.INST_NO;
        
        util.Dialog.open(app, "app/drmgs/yngbgs/youthLifeRecodePrint", "청소년생활기록부 출력", 700, 400, function(/*cpr.controls.EmbeddedApp*/ pcEmb) {

        }, vnRowData);
    }

    //삭제 
    else if(e.cellIndex == 18) {        
        delYouthLifeRecode();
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
