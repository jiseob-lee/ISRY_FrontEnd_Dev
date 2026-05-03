/************************************************
 * @파일명 : QesitmChcPopup.js
 * @프로그램명 :  
 * @작성자 : kim.seong.gyu
 * @작성일자: 2022. 5. 10. 오전 10:30:40
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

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

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            doList();
        }
    });
}


/*
 * "선택" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e){
    var btn1 = e.control;
    var vaCheckRows = app.lookup("grdList").getCheckRowIndices();
    var relmNm = app.lookup("ipbCode4").value;
    if("" == relmNm || null == relmNm) {
        util.Msg.alert(app, "설문영역명을 입력 해주세요.");
        return;
    }
    
    // 영역 생성 시 항목 선택 필수.
    if (vaCheckRows.length == 0) {
        util.Msg.alert(app, "항목을 선택해주세요.");
        return;
    }
    
    var ds1 = app.lookup("ds1").getRow(0);
    var vaRowData = [];
    
    vaCheckRows.forEach(function(idx){
    	var voRowData = app.lookup("grdList").getRow(idx).getRowData();
    	vaRowData.push(voRowData);
    });
    console.log(ds1.getValue("MNGR_MNG_PRVSON_YN"));
    
    var object = {
        rowDatas : vaRowData,
        relmNm : ds1.getValue("QUSTNB_RELM_ESNTAL_NM"),
        mngrPrvsonYn : ds1.getValue("MNGR_MNG_PRVSON_YN")
        
    }
    //console.log(object);
    app.close(object);
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick(e){
    var btnSearch = e.control;
    doList();
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(e){
    var btnReset = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    
    // cmbSrchCnd
    // ipbCode2
    
    app.lookup("cmbSrchCnd").redraw();
    app.lookup("ipbCode2").redraw();
    
}


/*
 * "닫기" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    app.close();
}

/*
 * 버튼(btnSearch)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSearchClick2(e){
    var btnSearch = e.control;
    
}

/*
 * 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick2(e){
    var btnReset = e.control;
    
}

/*
 * "문항 목록" 버튼(btnQesitmList2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnQesitmList2Click(e){
    var btnQesitmList2 = e.control;
    util.Dialog.open(app, "app/itgcms/syscmmn/survsht/QesitmList", "설문 문항 목록", 900, 720, function(){
        doList();
    });
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch1Search(e){
    var comBtnSearch1 = e.control;
    
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    util.DataMap.reset(app, "dmSearchParam");
    
    // cmbSrchCnd
    // ipbCode2
    
    app.lookup("cmbSrchCnd").redraw();
    app.lookup("ipbCode2").redraw();
}
