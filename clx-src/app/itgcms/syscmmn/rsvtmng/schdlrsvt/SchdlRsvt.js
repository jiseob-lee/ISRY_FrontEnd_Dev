/************************************************
 * @파일명 : SchdlRsvt.js
 * @프로그램명 :  
 * @작성자 : Ji.Seob.Lee
 * @작성일자: 2022. 4. 26. 오후 8:17:27
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var vsSysMenuNo    = ""; // 시스템메뉴번호
var vsFormat       = "";
var vdTodayDate    = ""; // 오늘일자
var vsToday        = ""; // 오늘일자(YYYYMMDD)
var vsCurrentYear  = "";     // 올해연도(YYYY)

var instNo         = ""; // 기관번호
var userId         = ""; // 사용자ID
var userNm         = ""; // 사용자명
var untTaskwkSeCd  = "";   // 단위업무
var untTaskwk      = ""; // 단위업무
var enfsnNo        = ""; // 사용자종사자번호

//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
 * 팝업 호출
 * @param {"CREATE" | "READ"} type 팝업 타입
 */
function openDailyPopup2(){
    
    
//    var voRowData = null;
//    
//    voRowData = searchKey;
    
    var popTitle = "날짜별 심리검사 예약현황 보기";
    
    var initValue = {
//        searchKey : voRowData,
//        taskwkSeCd : taskwkSeCd
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/rsvtmng/schdlrsvt/SchdlRsvtDailyDtlPop2", popTitle , 1280, 768, function(/*cpr.events.CUIEvent*/ e){
        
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
 * 팝업 호출
 * @param {"CREATE" | "READ"} type 팝업 타입
 */
function openDetailPopup(type){
    
        
    var popTitle = "";
    
    if (type == "CREATE") { // 신규 등록
    
       popTitle = "일정예약등록";
       
    } else if (type == "READ") { // 상세 진입
              
       popTitle = "일정예약상세";
    }
    
        
    var dmParam = app.lookup("dmDtlParam");
    
    var initValue = {
        viewType : type,
        resrceClMngEsntalNo:dmParam.getValue("RESRCE_CL_MNG_ESNTAL_NO"),
        rsvtSn:dmParam.getValue("RSVT_SN"),
        trprInfoNo:dmParam.getValue("TRPR_INFO_NO")
    }
    
    
    util.Dialog.open(app, "app/itgcms/syscmmn/rsvtmng/schdlrsvt/SchdlRsvtDtlPop", popTitle , 1280, 768, function(/*cpr.events.CUIEvent*/ e){
        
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
           
            // 조회 조건 초기화 정책 체크 필요.
            console.log("저장 후 재 조회 == " + returnValue);
            doList(returnValue);
            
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
	
	
	vsSysMenuNo    = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
    vsFormat       = app.getAppProperty("format");
    vdTodayDate    = moment().format(vsFormat); // 오늘일자
    vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
    vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)
    
    instNo         = util.Auth.getUserInfo(app, "INST_NO"); // 기관번호
    userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
    userNm         = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
    untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
    untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK"); // 현재 선택된 단위업무
    enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO"); // 사용자종사자번호
    
    // 검색 조건 Map
    util.DataMap.setValue(app, "dmSearchParam", "INST_NO", instNo);
    
    if(untTaskwk != "U15"){
        util.DataMap.setValue(app, "dmSearchParam", "UNT_TASKWK_SE_CD", untTaskwk);
    }else{
        util.DataMap.setValue(app, "dmSearchParam", "UNT_TASKWK_SE_CD", untTaskwkSeCd);
    }
    
    util.DataMap.setValue(app, "dmSearchParam", "USER_ID", userId);
    
    util.DataMap.setValue(app, "dmSearchParam", "SEARCH_START_DATE", DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    util.DataMap.setValue(app, "dmSearchParam", "SEARCH_END_DATE", DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    
            
	/*공통 서비스 호출 (공통코드, 현재일자 등)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            

            // select box 초기값 셋팅
            app.lookup("cmb2").selectItem(0);
            app.lookup("cmb3").selectItem(0);
            app.lookup("cmb4").selectItem(0);
            
            // 조회조건 그룹 갱신(데이터 변경이 있으면 갱신을 해줘야 적용됨.)
            util.Control.redraw(app, "grpSearch");
            
            // 조회 버튼 클릭               
            util.ComUdcBtn.dispatchEvent(app, "btnSearch", "click");
        }
    });
	
}




/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearchParam");
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch2(e){
    var btnSearch = e.control;
    doList();
    
}



/*
 * 사용자 정의 컨트롤에서 beforeInsert 이벤트 발생 시 호출.
 * 신규버튼 클릭전 호출 이벤트(신규 행 추가전에 체크할 비지니스 로직이 있는 경우 사용)
 */
function onComBtnGridBeforeInsert2(e){
    var comBtnGrid = e.control;
    
    e.preventDefault();
      
    openDetailPopup("CREATE");
    
}


/*
 * "날짜별 예약 현황 보기2" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
     openDailyPopup2();
    
}



/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    
    
    // 그리드에 선택한 row 조회키 추출
    var voDsList = app.lookup("dsList");
    var vnRowIdx = util.Grid.getIndex(app, "grdList");
    
    var dmParam = app.lookup("dmDtlParam");
    
    dmParam.setValue("RESRCE_CL_MNG_ESNTAL_NO", app.lookup("dsList").getValue(vnRowIdx, "RESRCE_CL_MNG_ESNTAL_NO"));
    dmParam.setValue("RSVT_SN", app.lookup("dsList").getValue(vnRowIdx, "RSVT_SN"));
    dmParam.setValue("TRPR_INFO_NO", app.lookup("dsList").getValue(vnRowIdx, "TRPR_INFO_NO"));
    
    // 상세 보기 팝업 오픈
    openDetailPopup("READ");
    
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER){
        doList();
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    
    var dmSearchParam = app.lookup("dmSearchParam");
    
    util.DataMap.reset(app, "dmSearchParam");
    
    app.lookup("cmb2").selectItem(0); // 검색구분
    app.lookup("cmb3").selectItem(0); // 예약상태
    app.lookup("cmnLinkSprtYmd").startDate = DateUtil.getFewMonthAgoDate(1, 0)['startDate'];
    app.lookup("cmnLinkSprtYmd").endDate = DateUtil.getFewMonthAgoDate(1, 0)['endDate'];
    
    dmSearchParam.setValue("INST_NO", instNo);
    dmSearchParam.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
    dmSearchParam.setValue("USER_ID", userId);
    
    util.Control.redraw(app, "grpSearch");
    
    app.lookup("ipbExcnInstNm").focus();
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    var cmb2 = e.control;
    
    var vaNewSelection = e.newSelection;
    
    if(vaNewSelection.length == 0) return false;
    
    var selectedLabel = vaNewSelection[0].label;
    
    if(selectedLabel == "전체"){
        app.lookup("ipbExcnInstNm").text = "";
        app.lookup("ipbExcnInstNm").displayText = "";
        util.DataMap.setValue(app, "dmSearchParam", "SEARCH_DATA", "");
//        console.log("00 SEARCH_DATA = " + util.DataMap.getValue(app, "dmSearchParam", "SEARCH_DATA"));
        app.lookup("ipbExcnInstNm").enabled = false;
        return false;
    }
    
    app.lookup("ipbExcnInstNm").enabled = true;
    
//    console.log("value = " + vaNewSelection[0].value);
//    console.log("SEARCH_KEY = " + util.DataMap.getValue(app, "dmSearchParam", "SEARCH_KEY"));
//    console.log("SEARCH_DATA = " + util.DataMap.getValue(app, "dmSearchParam", "SEARCH_DATA"));
    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    doList();
}

