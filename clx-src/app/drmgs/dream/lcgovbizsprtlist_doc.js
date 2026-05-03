/************************************************
 * @파일명 : lcgovbizsprtlist_doc.js
 * @프로그램명 :  
 * @작성자 : Kim MyeongHee
 * @작성일자: 2022. 6. 2. 오후 4:27:38
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2022. 6. 2,Kim MyeongHee] 디자인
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
                console.log(app.lookup("dsClienaInfo").getRowDataRanged());
                
                util.Control.redraw(app, "grpClienaBassInfo");
                util.Control.redraw(app, "grpCaseMng");
                
                var optVal = app.lookup("optLcltyBiz2");
                var dsClienaInfoSet = app.lookup("dsClienaInfo");
                
                console.log(dsClienaInfoSet.getValue(0, "CASE_COUNT"));
                
                if(dsClienaInfoSet.getValue(0, "CASE_COUNT") == "0"){
                    optVal.style.css("color", "#ff0000");
                } else {
                    optVal.style.css("color", "#000000");
                }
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

function callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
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
    var voDmDtlParam = app.lookup("dmDtlParam");
    
    // 공통 코드 조회
    callCommCd();
    
    if(voInitValue){
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */      
          
        voDmDtlParam.build(voInitValue.param);
        
    }
    
    console.log(voInitValue.param);
    doList();
}

/*
 * "목록" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    app.close();
}

