/************************************************
 * @파일명 : unRegCaseSprtList.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2023. 1. 2. 오전 11:16:47
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10); // 오늘일자(YYYYMMDD)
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
	
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnLoad", function(pbSuccess) {
        if (pbSuccess) {
            var dmSearch = app.lookup("dmSearch");
            dmSearch.setValue("UNT_TASKWK_SE_CD", untTaskwkSeCd);
            
            //년,월,일 잘라서 가져오기(숫자만)
            dmSearch.setValue("REG_BGNG_YMD"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
            dmSearch.setValue("REG_END_YMD"       , DateUtil.getFewMonthAgoDate(1, 0)['endDate']); 
            util.Control.redraw(app, "grpSearch");

            doList();
        }
    });
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    var dmPage = app.lookup("dmPage");
    dmPage.setValue("pageNo", 1);
    
    util.Control.redraw(app, ["comPageIndex1"]);

	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
		
	util.DataMap.reset(app, "dmSearch");
	
	var dmSearch = app.lookup("dmSearch");
    //년,월,일 잘라서 가져오기(숫자만)
    dmSearch.setValue("REG_BGNG_YMD"      , DateUtil.getFewMonthAgoDate(1, 0)['startDate']);
    dmSearch.setValue("REG_END_YMD"       , DateUtil.getFewMonthAgoDate(1, 0)['endDate']);
    util.Control.redraw(app, "grpSearch");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click(e){
    var sipb2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });
}

/*
 * "미등록사례 등록" 버튼(btnAdd2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnAdd2Click(e){
    var btnAdd2 = e.control;
    /** 
     * @type cpr.controls.Button
     */
    var btnInsert = e.control;
    util.openMainMenu(app, "app/itgcm/casemng/uneart/cnterSprtInsert", "시군구센터지원 등록", function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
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
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var grdList = e.control;
    var vnRowData     = grdList.getSelectedRow().getRowData();
    var detailUrl     = "app/itgcm/casemng/uneart/cnterSprtInsert";
    var detailTitle   = "시군구센터지원 등록";
    
    util.openMainMenu(app, detailUrl, detailTitle, function( /*cpr.controls.EmbeddedApp*/ pcEmb) {
        if (typeof pcEmb.isFloated == "function") {
            pcEmb.ready(function() {
                pcEmb.setAppProperties({
                    "type" : "READ",
                    "data": vnRowData
                });
            })
        } else {
            pcEmb.setAppProperties({
                "type" : "READ",
                "data": vnRowData
            });
        }
    });
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb2Click2(e){
    var sipb2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearch = app.lookup("dmSearch");
                dmSearch.setValue("PIC_INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
                dmSearch.setValue("PIC_INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명            
        }

        util.Control.redraw(app, "grpSearch");
    });
}
