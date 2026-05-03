/************************************************
 * @파일명 : ymdSchdlExmpl.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 11. 오후 2:31:59
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 14. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msYear = moment().format("YYYY");
var msMonth = moment().format("M");
var msDay = moment().format("DD");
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
 * 데이터 저장 서브미션 호출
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

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    //app.lookup("optDate").value = msYear + "년 " + msMonth + "월 " + msDay + "일"
    
    
    if(voInitValue){
    	app.lookup('dmSearch').setValue('WORK_YMD',voInitValue.date);
    	app.lookup('dmSearch').setValue('INIT_WORK_YMD',voInitValue.date);
        app.lookup('dmSearch').setValue('DEPT_CD',voInitValue.deptCd);
        util.Control.setValue(app, 'dtiInqYmd', voInitValue.date);
        util.Control.redraw(app, "grpSearch");
        doList();
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        //util.Control.redraw(app, paCtlId);
    }
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onBtnSearchSearch(e){
	var btnSearch = e.control;
	doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
	
	//util.DataMap.reset(app, "dmSearch");
	
    util.Control.setValue(app, 'dtiInqYmd', app.lookup('dmSearch').getValue('INIT_WORK_YMD'));
    util.Control.redraw(app, "grpSearch");
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
	var btn8 = e.control;
	app.close();
}
