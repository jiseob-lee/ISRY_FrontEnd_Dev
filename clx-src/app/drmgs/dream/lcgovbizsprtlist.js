/************************************************
 * @파일명 : lcgovbizsprtlist.js
 * @프로그램명 :  
 * @작성자 : Kim.Myeong.Hee
 * @작성일자: 2022. 6. 2. 오후 3:26:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 *  - 디자인 :Kim.Myeong.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                          // 오늘일자
var vsToday       = vdTodayDate.substring(0,4)+vdTodayDate.substring(5,7)+vdTodayDate.substring(8,10);  // 오늘일자(YYYYMMDD)
var vsSysMonth    = moment(vdTodayDate).format("YYYYMM");                   // 당월
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    var dsDataMap = app.lookup("dmSearchParam");
    var unregChkBoxGrp = app.lookup("cbgUnReg");
    
    for(var i=0; i<unregChkBoxGrp.getItemCount(); i++) {
        if(unregChkBoxGrp.isSelected(i)) {
            dsDataMap.setValue("UNREG_YN"+(i+1), "Y");
        } else {
            dsDataMap.setValue("UNREG_YN"+(i+1), "N");
        }
    }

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
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
//    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
//        
//        /*
//         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
//         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
//         */        
//        /**@type cpr.controls.Dialog*/
//        var dialog = e.control;
//        var returnValue = dialog.returnValue;
//        
//        /*
//         * returnValue 처리
//         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
//         */        
//        if(!ValueUtil.isNull(returnValue)){
//            
//        }
//                
//    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			//년,월,일 잘라서 가져오기(숫자만)
            var voDsMap = app.lookup("dmSearchParam");
            voDsMap.setValue("START_DATE", vdTodayDate.substring(0,4) + "0101");
            voDsMap.setValue("END_DATE"  , vsToday);
        
            util.Control.redraw(app, "grpSearch");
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
//	if (util.Grid.isModified(app, "grdId", "CRM")) {
//		return false;
//	}
//	
//	// 조회조건 유효성 체크
//	if(!util.validate(app, "grpSearch")) return false;
	
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
	
	// 1. 검색조건을 담은 데이터 map 초기화	
	//util.DataMap.reset(app, "dmSearchParam");
	app.lookup("dmSearchParam").clear();
	
	//년,월,일 잘라서 가져오기(숫자만)
    var voDsMap = app.lookup("dmSearchParam");
    voDsMap.setValue("START_DATE", vdTodayDate.substring(0,4) + "0101");
    voDsMap.setValue("END_DATE"  , vsToday);

	// 2. 검색조건 clear
    app.lookup("cbgUnReg").clearSelection();
    	
	// 3. 이전검색 그리드 데이터셋 클리어
	//util.DataSet.clear(app, "dsList");
    util.Control.redraw(app, "grpSearch");	
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdListRowDblclick(e){
    var vnRowIdx = e.control.getSelectedRowIndex();
    var voDsList = app.lookup("dsList");
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    voDmDtlParam.setValue("CASE_NO", voDsList.getValue(vnRowIdx, "CASE_NO"));
    voDmDtlParam.setValue("CASE_ODRNO", voDsList.getValue(vnRowIdx, "CASE_ODRNO"));
    
    var voInitValue = {
        param : voDmDtlParam.getDatas()
    }
    
    util.Dialog.open(app, "app/drmgs/dream/lcgovbizsprtlist_doc", "지자체사업지원현황 상세정보", 940, 760, function() {
        
    }, voInitValue);
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    util.Dialog.open(app, "app/itgcms/syscmmn/popup/OrganizationView", "기관검색", 1200, 600, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmSearchParam = app.lookup("dmSearchParam");
            dmSearchParam.setValue("INST_NO", voReturnVal.getValue("INST_NO")); //담당기관번호
            dmSearchParam.setValue("INST_NM", voReturnVal.getValue("INST_NM")); //담당기관명

            util.Control.redraw(app, "grpSearch");
        }
    });    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    doList();
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb2Clear(e){
    var sipb2 = e.control;
    var sipb2 = e.control;

    var dmSearchParam = app.lookup("dmSearchParam");
        dmSearchParam.setValue("INST_NO", ""); 
        dmSearchParam.setValue("INST_NM", "");

    util.Control.redraw(app, "grpSearch");
}
