/************************************************
 * @파일명 : invtnprpsl_upd.js
 * @프로그램명 :  
 * @작성자 : Jeong.Won.Je
 * @작성일자: 2022. 2. 16. 오후 4:04:01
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

    var vsEditorValue = "<p><span style='font-size: 18pt; color: rgb(0, 0, 0);'>1. 제안내용 : 채팅상담실을 개설하면 영문 우선으로 되어 있어 한/영 변환키를 눌러주어야 하는 불편함이 있음.</span></p>"
                        + "<p><span style='font-size: 18pt; color: rgb(0, 0, 0);'>2. 목적 : 채팅상담의 불편함 해소</span></p>"
                        + "<p><span style='font-size: 18pt; color: rgb(0, 0, 0);'>3. 구체적 추진방법 : 채팅상담실 개설 시 한글 우선 적용으로 개선</span></p>"
                        + "<p><span style='font-size: 18pt; color: rgb(0, 0, 0);'>4. 기대효과 : 조금 더 빨리 내담자의 말에 반응할 수 있음.</span></p>";
     
     app.lookup("cmnHtmlEditor1").setValue(vsEditorValue);
}

